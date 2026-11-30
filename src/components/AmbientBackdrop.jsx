export function AmbientBackdrop({ idSuffix = 'public' }) {
  const gridId = `pixelGrid-${idSuffix}`;
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <pattern id={gridId} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" stroke="rgba(130, 72, 255, 0.14)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1440" height="900" fill={`url(#${gridId})`} />

        {/* Retro pixel circuit traces */}
        <path
          d="M0 160 H140 V220 H240 M1440 180 H1280 V250 H1160 M0 700 H180 V640 H290 M1440 720 H1240 V650 H1120"
          stroke="rgba(0, 229, 255, 0.22)"
          strokeWidth="4"
          strokeLinecap="square"
        />
        <path
          d="M0 320 H90 V380 H180 M1440 340 H1340 V410 H1250"
          stroke="rgba(255, 61, 240, 0.2)"
          strokeWidth="4"
          strokeLinecap="square"
        />

        {/* Pixel stars */}
        <rect x="110" y="110" width="8" height="8" fill="#ffd426" opacity="0.55" />
        <rect x="1320" y="120" width="8" height="8" fill="#00e5ff" opacity="0.55" />
        <rect x="260" y="790" width="8" height="8" fill="#ff3df0" opacity="0.5" />
        <rect x="1190" y="810" width="8" height="8" fill="#ffd426" opacity="0.55" />
        <rect x="720" y="70" width="6" height="6" fill="#00e5ff" opacity="0.45" />
      </svg>
    </div>
  );
}
