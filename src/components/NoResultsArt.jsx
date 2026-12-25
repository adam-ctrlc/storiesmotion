/** A film strip under a magnifying glass that found nothing. Decorative. */
export default function NoResultsArt({ className = "" }) {
  const holes = [44, 68, 92, 116, 140, 164, 188];
  return (
    <svg
      viewBox="0 0 280 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g transform="rotate(-8 120 100)">
        <rect
          x="30"
          y="38"
          width="184"
          height="124"
          rx="22"
          fill="#26262e"
          stroke="#53535f"
          strokeWidth="3"
        />
        {holes.map((x) => (
          <g key={x} fill="#0f0f13">
            <rect x={x - 6} y="47" width="12" height="10" rx="2.5" />
            <rect x={x - 6} y="143" width="12" height="10" rx="2.5" />
          </g>
        ))}
        <rect x="42" y="66" width="160" height="68" rx="14" fill="#3f3f49" />
        <path d="M76 84v32l27-16z" fill="#737373" />
      </g>
      <path
        d="m209 157 38 38"
        stroke="#e5202b"
        strokeWidth="17"
        strokeLinecap="round"
      />
      <circle
        cx="172"
        cy="120"
        r="50"
        fill="#0f0f13"
        stroke="#e5202b"
        strokeWidth="9"
      />
      <circle cx="155" cy="110" r="5.5" fill="#fff" />
      <circle cx="189" cy="110" r="5.5" fill="#fff" />
      <path
        d="M152 141c10-13 30-13 40 0"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
