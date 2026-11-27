export function AmbientBackdrop({ idSuffix = 'public' }) {
  const gradId = `cityFade-${idSuffix}`;
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b32d6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#090416" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 640 L120 580 L210 620 L210 900 L0 900 Z M1180 420 L1310 350 L1440 410 L1440 900 L1180 900 Z M980 540 L1080 490 L1170 535 L1170 900 L980 900 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M-60 480 Q 340 360 720 470 T 1500 390"
          stroke="rgba(182, 136, 255, 0.16)"
          strokeWidth="2"
        />
        <path
          d="M-60 540 Q 380 430 760 520 T 1500 450"
          stroke="rgba(212, 107, 255, 0.1)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
