/**
 * Architectural fallback artwork for the hero, shown until real photography is uploaded
 * in Admin → Website Content → Hero. Layered Aravalli ridgelines + a linear skyline.
 */
export default function HeroArt() {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24060d" />
          <stop offset="0.55" stopColor="#4a0d1b" />
          <stop offset="1" stopColor="#6e1427" />
        </linearGradient>
        <radialGradient id="sun" cx="0.72" cy="0.42" r="0.35">
          <stop offset="0" stopColor="#d9a2ac" stopOpacity="0.55" />
          <stop offset="1" stopColor="#d9a2ac" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#sky)" />
      <rect width="1600" height="1000" fill="url(#sun)" />
      <circle cx="1150" cy="420" r="70" fill="#f4e4e6" opacity="0.18" />

      {/* skyline in fine line */}
      <g fill="none" stroke="#f4e4e6" strokeOpacity="0.22" strokeWidth="1.2">
        <path d="M760 690 V470 H840 V690 M790 470 V430 H812 V470" />
        <path d="M860 690 V390 H960 V690" />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={`f${i}`} d={`M860 ${410 + i * 22} H960`} />
        ))}
        <path d="M980 690 V500 H1040 V690" />
        <path d="M1060 690 V340 L1110 310 L1160 340 V690" />
        {Array.from({ length: 15 }).map((_, i) => (
          <path key={`g${i}`} d={`M1060 ${360 + i * 22} H1160`} />
        ))}
        <path d="M1180 690 V450 H1270 V690" />
        <path d="M1290 690 V540 H1360 V690" />
      </g>

      <path d="M0 720 L120 640 L230 680 L360 590 L470 650 L600 560 L720 620 L860 570 L990 640 L1120 590 L1260 650 L1400 600 L1600 660 V1000 H0Z" fill="#3a0a15" opacity="0.85" />
      <path d="M0 800 L140 740 L280 770 L420 710 L560 760 L700 720 L860 780 L1000 730 L1160 790 L1300 750 L1460 790 L1600 760 V1000 H0Z" fill="#24060d" opacity="0.9" />
      <path d="M0 880 L200 850 L420 870 L640 840 L860 875 L1080 845 L1320 880 L1600 850 V1000 H0Z" fill="#141112" opacity="0.85" />
    </svg>
  );
}
