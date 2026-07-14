// AnchorLine — the app's signature motif.
// A length of rope with a knot for each unit (onboarding step, day of the week).
// Tied knots = complete. Loose ends = ahead. Reused wherever progress needs showing.

export default function AnchorLine({ steps, activeIndex = -1, labels, size = "md" }) {
  const knotSize = size === "sm" ? 10 : 14;
  const gap = size === "sm" ? 28 : 44;
  const width = gap * (steps - 1) + knotSize;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={width}
        height={knotSize + 8}
        viewBox={`0 0 ${width} ${knotSize + 8}`}
        role="img"
        aria-label={`Progress: ${Math.max(activeIndex + 1, 0)} of ${steps}`}
      >
        {/* the rope */}
        <line
          x1={knotSize / 2}
          y1={(knotSize + 8) / 2}
          x2={width - knotSize / 2}
          y2={(knotSize + 8) / 2}
          stroke="#D8C7A8"
          strokeWidth="2.5"
          strokeDasharray="0.1 6"
          strokeLinecap="round"
        />
        {/* the tied portion, up to the active index */}
        {activeIndex >= 0 && (
          <line
            x1={knotSize / 2}
            y1={(knotSize + 8) / 2}
            x2={knotSize / 2 + gap * activeIndex}
            y2={(knotSize + 8) / 2}
            stroke="#B8933E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
        {/* knots */}
        {Array.from({ length: steps }).map((_, i) => (
          <circle
            key={i}
            cx={knotSize / 2 + gap * i}
            cy={(knotSize + 8) / 2}
            r={i <= activeIndex ? knotSize / 2 : knotSize / 2 - 2}
            fill={i <= activeIndex ? "#B8933E" : "#FAF8F4"}
            stroke={i <= activeIndex ? "#8E7130" : "#D8C7A8"}
            strokeWidth="2"
          />
        ))}
      </svg>
      {labels && (
        <div className="flex justify-between w-full text-[11px] font-mono uppercase tracking-wide text-ink-soft/70" style={{ width }}>
          {labels.map((l, i) => (
            <span key={i} className={i <= activeIndex ? "text-brass-dark" : ""}>{l}</span>
          ))}
        </div>
      )}
    </div>
  );
}
