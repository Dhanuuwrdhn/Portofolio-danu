import { LOGO_PATHS } from "@/components/brand/Logo";

// Line drawings the particles assemble into, one per slide, keyed by the slide's `key`.
// `d` is drawn by the particles; `flow` is where the green pulses travel.
export type Shape = {
  box: number; // side of the square the paths are drawn in, y pointing down
  d: string[];
  flow: string[];
  fill?: boolean; // also scatter particles inside the outlines
};

const rect = (x: number, y: number, w: number, h: number, r = 3) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const circle = (x: number, y: number, r: number) =>
  `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}Z`;

function gear(cx: number, cy: number, r: number, teeth: number) {
  const step = (Math.PI * 2) / teeth;
  const at = (a: number, rad: number) =>
    `${(cx + Math.cos(a) * rad).toFixed(2)} ${(cy + Math.sin(a) * rad).toFixed(2)}`;
  const points = Array.from({ length: teeth }, (_, i) => {
    const a = i * step;
    return [
      at(a - step * 0.3, r * 0.8),
      at(a - step * 0.18, r),
      at(a + step * 0.18, r),
      at(a + step * 0.3, r * 0.8),
    ];
  }).flat();
  return `M${points.join("L")}Z`;
}

const logo: Shape = { box: 24, d: [LOGO_PATHS.top, LOGO_PATHS.bottom], flow: [LOGO_PATHS.cut], fill: true };

const shapes: Record<string, Shape> = {
  intro: logo,
  // Web, mobile and server, wired together
  about: {
    box: 100,
    d: [
      rect(2, 14, 62, 44, 4), "M2 24H64", "M10 33H34", "M10 41H50", "M10 49H42",
      rect(74, 26, 24, 46, 5), "M82 32H90",
      rect(14, 74, 38, 9, 2), rect(14, 86, 38, 9, 2), "M20 78.5H26", "M20 90.5H26",
    ],
    flow: ["M33 58V74", "M52 78.5H86V72"],
  },
  // Labamu: a payment terminal printing a receipt
  "exp-5": {
    box: 100,
    d: [
      "M34 30V4L39 8L44.5 4L50 8L55.5 4L61 8L66 4V30", "M42 15H58", "M42 22H52",
      rect(22, 30, 56, 66, 7), rect(30, 37, 40, 20, 3),
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => rect(30 + (i % 3) * 14.5, 63 + Math.floor(i / 3) * 10, 11, 6, 1.5)),
    ],
    flow: ["M34 52L42 46L49 49L57 42L66 44"],
  },
  // Sprout Digital Labs: mobile app talking to its backend
  "exp-4": {
    box: 100,
    d: [
      rect(4, 10, 40, 80, 7), "M18 17H30", rect(11, 25, 26, 18, 3), "M11 51H37", "M11 58H30", rect(11, 68, 26, 11, 4),
      rect(66, 22, 32, 15, 3), rect(66, 42.5, 32, 15, 3), rect(66, 63, 32, 15, 3),
      "M72 29.5H80", "M72 50H80", "M72 70.5H80",
    ],
    flow: ["M44 50H66", "M44 50H55V29.5H66", "M44 50H55V70.5H66"],
  },
  // Technical leader: one lead, branching teams
  "exp-2": {
    box: 100,
    d: [
      circle(50, 13, 10), circle(50, 13, 4),
      circle(16, 51, 7), circle(50, 51, 7), circle(84, 51, 7),
      ...[6, 26, 40, 60, 74, 94].map((x) => circle(x, 88, 5)),
    ],
    flow: [
      "M50 23V34H16V44", "M50 23V44", "M50 23V34H84V44",
      "M16 58V70H6V83", "M16 58V70H26V83", "M50 58V70H40V83", "M50 58V70H60V83", "M84 58V70H74V83", "M84 58V70H94V83",
    ],
  },
  // Android internship
  "exp-1": {
    box: 100,
    d: [
      rect(24, 3, 52, 94, 8), "M44 10H56",
      "M34 55A16 16 0 0 1 66 55Z", "M39 42L34 34", "M61 42L66 34", circle(44, 48.5, 1.4), circle(56, 48.5, 1.4),
      rect(34, 68, 32, 6, 3),
    ],
    flow: ["M37 71H63"],
  },
  // Graduation cap
  "exp-3": {
    box: 100,
    d: ["M50 18L98 40L50 62L2 40Z", "M22 50V72Q50 90 78 72V50", circle(88, 78, 3)],
    flow: ["M50 40L88 46V75"],
  },
  // SPEKTRA: transmission tower and its lines
  "proj-11": {
    box: 100,
    d: [
      "M50 2L43 20L28 98", "M50 2L57 20L72 98", "M43 20H57",
      "M43 20L18 28H82L57 20", "M40 38L10 47H90L60 38", "M41 28L59 38L38 47L64 60L33 72L69 84L28 98",
      "M59 28L41 38L62 47L36 60L67 72L31 84L72 98", "M36 60H64", "M33 72H67",
      "M18 28V33", "M82 28V33", "M10 47V52", "M90 47V52",
    ],
    flow: ["M-6 30Q6 41 18 33", "M82 33Q94 41 106 30", "M-6 51Q2 59 10 52", "M90 52Q98 59 106 51"],
  },
  // Invoice with a signature
  "proj-12": {
    box: 100,
    d: [
      "M18 2H64L82 20V98H18Z", "M64 2V20H82", "M28 20H48", "M28 28H42",
      "M28 42H72", "M28 50H72", "M28 58H72", "M56 42V66", "M28 66H72",
    ],
    flow: ["M46 86C50 70 54 74 52 84S58 90 60 80S64 78 64 84S70 86 74 80"],
  },
  // E-statement: runs on the 1st of each month
  "proj-1": {
    box: 100,
    d: [
      rect(6, 12, 88, 82, 6), "M6 32H94", "M28 4V20", "M72 4V20",
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => rect(16 + ((i + 1) % 4) * 18.5, 41 + Math.floor((i + 1) / 4) * 16.5, 12, 10, 2)),
    ],
    flow: [rect(16, 41, 12, 10, 2)],
  },
  // KejarTugas: a card crossing the board
  "proj-2": {
    box: 100,
    d: [
      rect(2, 8, 29, 84, 4), rect(35.5, 8, 29, 84, 4), rect(69, 8, 29, 84, 4),
      "M8 17H20", "M41.5 17H53", "M75 17H87",
      rect(7, 25, 19, 14, 2), rect(7, 44, 19, 14, 2), rect(7, 63, 19, 14, 2),
      rect(40.5, 25, 19, 14, 2), rect(40.5, 44, 19, 14, 2), rect(74, 25, 19, 14, 2),
    ],
    flow: ["M16.5 70H50V51H83.5V39"],
  },
  // Server metrics
  "proj-3": {
    box: 100,
    d: [
      rect(2, 10, 96, 66, 5), "M50 76V90", "M32 90H68", "M12 20V66H88",
      rect(19, 52, 8, 14, 1), rect(33, 46, 8, 20, 1), rect(47, 54, 8, 12, 1), rect(61, 42, 8, 24, 1), rect(75, 48, 8, 18, 1),
    ],
    flow: ["M14 44L26 36L36 40L46 22L54 46L64 28L74 34L88 20"],
  },
  // Tukerin: two items trading places
  "proj-4": {
    box: 100,
    d: [
      rect(2, 34, 30, 32, 4), "M2 45H32", "M17 34V45",
      circle(83, 50, 16), circle(83, 50, 7),
      "M66 10L74 18L66 26", "M34 74L26 82L34 90",
    ],
    flow: ["M17 30V18H74", "M83 70V82H26"],
  },
  // Customer service chat
  "proj-5": {
    box: 100,
    d: [
      "M10 6H62A7 7 0 0 1 69 13V39A7 7 0 0 1 62 46H26L12 58V46H10A7 7 0 0 1 3 39V13A7 7 0 0 1 10 6Z",
      circle(22, 26, 3), circle(36, 26, 3), circle(50, 26, 3),
      "M78 34H90A7 7 0 0 1 97 41V73A7 7 0 0 1 90 80H88V93L74 80H40A7 7 0 0 1 33 73V56",
    ],
    flow: ["M44 58H86", "M44 68H72"],
  },
  // Invoice OCR: scanner over a document
  "proj-6": {
    box: 100,
    d: [
      "M4 20V4H20", "M80 4H96V20", "M96 80V96H80", "M20 96H4V80",
      rect(22, 12, 56, 76, 3), "M31 24H52", "M31 34H69", "M31 66H69", "M31 76H58",
    ],
    flow: ["M8 50H92", "M92 50H8"],
  },
  // SentralPart: meshing gears
  "proj-7": {
    box: 100,
    d: [gear(36, 40, 34, 12), circle(36, 40, 11), gear(80, 79, 20, 8), circle(80, 79, 6)],
    flow: [circle(36, 40, 19)],
  },
  // UMKM: a shop front
  "proj-8": {
    box: 100,
    d: [
      "M16 8H84L96 34H4Z", "M39 8L34.7 34", "M61 8L65.3 34",
      "M10 46V94H90V46", rect(20, 56, 32, 22, 2), "M62 94V56H80V94", circle(76, 76, 1.2),
    ],
    flow: ["M4 34A7.67 8 0 0 0 19.33 34A7.67 8 0 0 0 34.67 34A7.67 8 0 0 0 50 34A7.67 8 0 0 0 65.33 34A7.67 8 0 0 0 80.67 34A7.67 8 0 0 0 96 34"],
  },
  contact: {
    box: 100,
    d: [rect(3, 18, 94, 64, 5), "M5 79L38 48", "M95 79L62 48"],
    flow: ["M5 21L50 58L95 21"],
  },
};

// A slide without a drawing of its own shows the logo.
export const shapeFor = (key: string) => shapes[key] ?? logo;
