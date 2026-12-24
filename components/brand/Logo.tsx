// "Interlock" monogram: a D sliced by an S. The cut is the S, the silhouette is the D,
// and the two halves hook into each other. One colour, so it works on any background.

export const LOGO_PATHS = {
  top: "M0 0H12A12 12 0 0 1 21.562 4.75H9A4.25 4.25 0 0 0 9 13.25H15A1.75 1.75 0 0 1 15 16.75H0Z",
  bottom: "M0 19.25H15A4.25 4.25 0 0 0 15 10.75H9A1.75 1.75 0 0 1 9 7.25H23.02A12 12 0 0 1 12 24H0Z",
  // Centre line of the S-shaped gap between the halves
  cut: "M22.4 6H9A3 3 0 0 0 9 12H15A3 3 0 0 1 15 18H0",
};

interface LogoMarkProps {
  color?: string;
  lifted?: boolean;
  className?: string;
  title?: string;
}

export function LogoMark({ color = "#18181B", lifted = false, className, title }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ overflow: "visible" }}
    >
      <path
        fill={color}
        d={LOGO_PATHS.top}
        style={{
          transform: lifted ? "translateY(-6px)" : "none",
          opacity: lifted ? 0 : 1,
          transition: "transform 180ms cubic-bezier(.3,1.6,.5,1), opacity 160ms ease",
        }}
      />
      <path fill={color} d={LOGO_PATHS.bottom} />
    </svg>
  );
}
