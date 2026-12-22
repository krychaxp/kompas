import { DIMENSION_LIST, type DimensionKey } from '@/lib/dimensions';

interface RadarChartProps {
  fuelScores: Record<DimensionKey, number>;
  declaredScores: Record<DimensionKey, number>;
}

const CENTER = 160;
const MAX_RADIUS = 104;
const GRID_LEVELS = [0.25, 0.5, 0.75, 1] as const;

function polarToCartesian(angleDeg: number, radius: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)];
}

function buildPolygonPoints(values: readonly number[]): string {
  return values
    .map((val, idx) => {
      const angle = (360 / values.length) * idx;
      const radius = (Math.min(100, Math.max(0, val)) / 100) * MAX_RADIUS;
      const [x, y] = polarToCartesian(angle, radius);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function RadarChart({ fuelScores, declaredScores }: RadarChartProps) {
  const count = DIMENSION_LIST.length;
  const fuelValues = DIMENSION_LIST.map((d) => fuelScores[d.key]);
  const declaredValues = DIMENSION_LIST.map((d) => declaredScores[d.key]);

  const fuelPoints = buildPolygonPoints(fuelValues);
  const declaredPoints = buildPolygonPoints(declaredValues);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 320 320"
        className="h-auto w-full max-w-[320px]"
        role="img"
        aria-label="Wykres radarowy 6 osi kierunku: realne paliwo kontra deklarowane wartości"
      >
        {GRID_LEVELS.map((level) => {
          const pts = DIMENSION_LIST.map((_, idx) => {
            const [x, y] = polarToCartesian(
              (360 / count) * idx,
              MAX_RADIUS * level
            );
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={level}
              points={pts}
              fill="none"
              stroke="#E5DFD3"
              strokeWidth="1"
            />
          );
        })}

        {DIMENSION_LIST.map((dim, idx) => {
          const angle = (360 / count) * idx;
          const [endX, endY] = polarToCartesian(angle, MAX_RADIUS);
          const [labelX, labelY] = polarToCartesian(angle, MAX_RADIUS + 24);
          const anchor =
            Math.abs(labelX - CENTER) < 12
              ? 'middle'
              : labelX > CENTER
                ? 'start'
                : 'end';

          return (
            <g key={dim.key}>
              <line
                x1={CENTER}
                y1={CENTER}
                x2={endX.toFixed(1)}
                y2={endY.toFixed(1)}
                stroke="#E5DFD3"
                strokeWidth="1"
              />
              <text
                x={labelX.toFixed(1)}
                y={(labelY + 4).toFixed(1)}
                textAnchor={anchor}
                className="fill-ink-muted font-mono text-[10px]"
              >
                {dim.shortLabel}
              </text>
            </g>
          );
        })}

        <polygon
          points={declaredPoints}
          fill="rgba(42, 92, 77, 0.08)"
          stroke="#2A5C4D"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />

        <polygon
          points={fuelPoints}
          fill="rgba(168, 75, 23, 0.22)"
          stroke="#A84B17"
          strokeWidth="2.2"
        />

        {fuelValues.map((val, idx) => {
          const angle = (360 / count) * idx;
          const [x, y] = polarToCartesian(angle, (val / 100) * MAX_RADIUS);
          return (
            <circle
              key={DIMENSION_LIST[idx]?.key ?? idx}
              cx={x.toFixed(1)}
              cy={y.toFixed(1)}
              r="3.2"
              fill="#A84B17"
            />
          );
        })}
      </svg>

      <div className="text-ink-muted mt-2 flex flex-wrap items-center justify-center gap-4 font-mono text-[11px]">
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-accent h-2.5 w-2.5 rounded-full" />
          Realne paliwo (energia i talenty)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="border-sage h-0.5 w-4 border-t-2 border-dashed" />
          Deklarowane wartości
        </span>
      </div>
    </div>
  );
}
