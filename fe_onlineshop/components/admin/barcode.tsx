import { encodeCode128B } from "@/lib/barcode128";

// Renders a Code 128 (subset B) barcode as inline SVG. Pure/stateless, so it
// works in a server component and prints crisply (shapeRendering=crispEdges,
// vector bars — no raster blur on thermal printers).
export function Barcode({
  value,
  height = 56,
  moduleWidth = 2,
  className,
}: {
  value: string;
  height?: number;
  moduleWidth?: number;
  className?: string;
}) {
  const { width, bars } = encodeCode128B(value);
  const pxWidth = width * moduleWidth;

  return (
    <svg
      viewBox={`0 0 ${pxWidth} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className={className}
      role="img"
      aria-label={`Barcode ${value}`}
    >
      <rect x={0} y={0} width={pxWidth} height={height} fill="#fff" />
      {bars.map((b, i) => (
        <rect
          key={i}
          x={b.x * moduleWidth}
          y={0}
          width={b.w * moduleWidth}
          height={height}
          fill="#000"
        />
      ))}
    </svg>
  );
}
