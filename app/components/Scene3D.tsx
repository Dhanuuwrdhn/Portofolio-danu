"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { shapeFor } from "@/app/components/shapes";

export type Direction = "up" | "down" | "left" | "right";

const COUNT = 3600; // particles in the drawing
const PULSES = 120; // green particles travelling along the flow paths
const LUT = 400; // samples per flow path
const TRAIL = 40; // particles per pulse, fading towards the tail
const GREEN = new THREE.Color("#10B981");
const MORPH_MS = 1300;
const STAGGER = 0.35; // share of the morph spent on staggered starts

// Deterministic PRNG so the layout is identical on every load.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------- drawings → points ----------

function toPath(d: string) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  return path;
}

type Sampled = { points: Float32Array; flows: { lut: Float32Array; length: number }[] };
const cache = new Map<string, Sampled>();

// Turns a drawing into points in a -1..1 square, evenly spaced along its lines.
function sampleShape(key: string): Sampled {
  const cached = cache.get(key);
  if (cached) return cached;

  const { box, d, flow, fill } = shapeFor(key);
  const r = rng(17);
  const points = new Float32Array(COUNT * 3);
  const put = (out: Float32Array, i: number, x: number, y: number, z: number) =>
    out.set([(x / box) * 2 - 1, 1 - (y / box) * 2, z], i * 3);

  // The flow lines are part of the drawing too, so they read even between pulses.
  const paths = (fill ? d : [...d, ...flow]).map(toPath);
  const lengths = paths.map((p) => p.getTotalLength());
  const total = lengths.reduce((a, b) => a + b, 0);
  const onLines = fill ? Math.floor(COUNT * 0.4) : COUNT;
  let p = 0;
  let before = 0;
  for (let i = 0; i < onLines; i++) {
    const at = (i / onLines) * total;
    while (p < paths.length - 1 && at > before + lengths[p]) before += lengths[p++];
    const pt = paths[p].getPointAtLength(at - before);
    // Two layers give the drawing thickness when it turns.
    put(points, i, pt.x, pt.y, i % 2 ? 0.045 : -0.045);
  }
  if (fill) {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const areas = d.map((s) => new Path2D(s));
    for (let i = onLines; i < COUNT; ) {
      const x = r() * box;
      const y = r() * box;
      if (areas.some((a) => ctx.isPointInPath(a, x, y))) put(points, i++, x, y, (r() - 0.5) * 0.14);
    }
  }

  const flows = flow.map((s) => {
    const path = toPath(s);
    const length = path.getTotalLength();
    const lut = new Float32Array(LUT * 3);
    for (let i = 0; i < LUT; i++) {
      const pt = path.getPointAtLength((i / (LUT - 1)) * length);
      put(lut, i, pt.x, pt.y, 0.08);
    }
    return { lut, length: length / box };
  });

  const sampled = { points, flows };
  cache.set(key, sampled);
  return sampled;
}

// ---------- the morphing drawing ----------

const PUSH: Record<Direction, [number, number]> = {
  // Particles stream the way the page is moving.
  right: [-1, 0],
  left: [1, 0],
  down: [0, 1],
  up: [0, -1],
};

function Drawing({ shape, dir, still }: { shape: string; dir: Direction; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geo = useRef<THREE.BufferGeometry>(null);
  const pulseGeo = useRef<THREE.BufferGeometry>(null);
  const start = useRef(-1);
  const settled = useRef(false);
  const { size, viewport, invalidate } = useThree();

  const { positions, from, delay, drift, pulses, pulseColors } = useMemo(() => {
    const r = rng(23);
    const cloud = Float32Array.from({ length: COUNT * 3 }, () => (r() - 0.5) * 5);
    return {
      positions: cloud,
      from: cloud.slice(),
      delay: Float32Array.from({ length: COUNT }, () => r() * STAGGER),
      drift: Float32Array.from({ length: COUNT * 3 }, () => r() - 0.5),
      pulses: new Float32Array(PULSES * 3),
      pulseColors: new Float32Array(PULSES * 3),
    };
  }, []);

  useEffect(() => {
    // Start from wherever the particles are, so a quick second swipe never jumps.
    if (geo.current) from.set(geo.current.attributes.position.array);
    start.current = performance.now();
    settled.current = false;
    invalidate();
  }, [shape, from, invalidate]);

  useFrame(({ clock }) => {
    if (!geo.current || !pulseGeo.current || !group.current || start.current < 0) return;
    const { points, flows } = sampleShape(shape);
    const t = still ? 1 : Math.min(1, (performance.now() - start.current) / MORPH_MS);

    if (!settled.current) {
      const [px, py] = PUSH[dir];
      const out = geo.current.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        const local = Math.min(1, Math.max(0, (t - delay[i]) / (1 - STAGGER)));
        const e = easeInOutCubic(local);
        const swell = Math.sin(Math.PI * local);
        const k = i * 3;
        const push = (0.35 + drift[k] * 0.7) * swell;
        out[k] = from[k] + (points[k] - from[k]) * e + px * push + drift[k + 1] * swell * 0.7;
        out[k + 1] = from[k + 1] + (points[k + 1] - from[k + 1]) * e + py * push + drift[k + 2] * swell * 0.7;
        out[k + 2] = from[k + 2] + (points[k + 2] - from[k + 2]) * e + drift[k] * swell * 1.6;
      }
      geo.current.attributes.position.needsUpdate = true;
      settled.current = t === 1;
    }

    const time = still ? 1 : clock.elapsedTime;
    const shown = Math.max(0, (t - 0.75) * 4); // pulses light up once the drawing has formed
    const { position: pulse, color } = pulseGeo.current.attributes;
    for (let i = 0; i < PULSES; i++) {
      const { lut, length } = flows[i % flows.length];
      const slot = Math.floor(i / flows.length);
      // Constant speed on screen, one or more evenly spaced pulses depending on the path count.
      const pulsesOnPath = Math.ceil(PULSES / flows.length / TRAIL);
      const phase = Math.floor(slot / TRAIL) / pulsesOnPath;
      const tail = slot % TRAIL;
      const u = (time * 0.32 - tail * 0.006) / Math.max(length, 0.4) + phase;
      const at = Math.floor((((u % 1) + 1) % 1) * (LUT - 1)) * 3;
      pulse.setXYZ(i, lut[at], lut[at + 1], lut[at + 2]);
      const glow = shown * (1 - tail / TRAIL) ** 1.5;
      color.setXYZ(i, GREEN.r * glow, GREEN.g * glow, GREEN.b * glow);
    }
    pulse.needsUpdate = color.needsUpdate = true;

    if (!still) {
      group.current.rotation.y = -0.12 + Math.sin(time * 0.45) * 0.3;
      group.current.rotation.x = Math.sin(time * 0.33) * 0.08;
    }
  });

  // Beside the text column from 768px (Tailwind md), above the text block on phones.
  const side = size.width >= 768;
  const { width: w, height: h } = viewport;
  const scale = side ? Math.min(1.8, w * 0.155) : Math.min(h * 0.13, w * 0.36);
  const position: [number, number, number] = side ? [w * 0.23, 0, 0] : [0, h * 0.29, 0];

  return (
    <group ref={group} position={position} scale={scale}>
      <points frustumCulled={false}>
        <bufferGeometry ref={geo}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={side ? 0.026 : 0.022} transparent opacity={0.95} depthWrite={false} />
      </points>
      <points frustumCulled={false}>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulses, 3]} />
          <bufferAttribute attach="attributes-color" args={[pulseColors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.07}
          transparent
          // Brightest wins: overlapping particles keep the exact brand green instead of adding up to cyan
          blending={THREE.CustomBlending}
          blendEquation={THREE.MaxEquation}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

// ---------- atmosphere ----------

// Soft smoke puff drawn once on a 2D canvas: many faint overlapping blobs.
function useSmokeTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = rng(7);
    for (let i = 0; i < 70; i++) {
      const x = 128 + (r() - 0.5) * 110;
      const y = 128 + (r() - 0.5) * 110;
      const rad = 25 + r() * 70;
      const grad = g.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, "rgba(255,255,255,0.07)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function Smoke() {
  const tex = useSmokeTexture();
  const ref = useRef<THREE.Sprite>(null);
  const { width } = useThree((s) => s.viewport);
  useFrame((_, dt) => {
    if (ref.current) ref.current.material.rotation += dt * 0.03;
  });
  return (
    <sprite ref={ref} position={[width * 0.3, 0, -4]} scale={11}>
      <spriteMaterial map={tex} color="#6b6b6b" transparent opacity={0.45} depthWrite={false} />
    </sprite>
  );
}

function Stars({ count = 420 }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const r = rng(3);
    return Float32Array.from({ length: count * 3 }, (_, i) =>
      // Kept behind the drawing: a star close to the camera would show up as a grey square.
      i % 3 === 2 ? -r() * 9 : (r() - 0.5) * 26,
    );
  }, [count]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.006;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.03} transparent opacity={0.4} depthWrite={false} />
    </points>
  );
}

// Small mouse parallax.
function Rig({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  useFrame(({ camera }, dt) => {
    const k = 1 - Math.exp(-dt * 3);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.current.x * 0.4, k);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.current.y * 0.3, k);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene3D({
  shape,
  dir,
  still,
  onReady,
}: {
  shape: string;
  dir: Direction;
  still: boolean; // reduced motion: show each drawing without moving it
  onReady?: () => void;
}) {
  const pointer = useRef({ x: 0, y: 0 });

  // Canvas is pointer-events-none so it never blocks the UI; track the mouse on window instead.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={still ? "demand" : "always"}
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#0a0a0b");
          onReady?.();
        }}
      >
        {!still && <Rig pointer={pointer} />}
        <Smoke />
        <Stars />
        <Drawing shape={shape} dir={dir} still={still} />
      </Canvas>
    </div>
  );
}
