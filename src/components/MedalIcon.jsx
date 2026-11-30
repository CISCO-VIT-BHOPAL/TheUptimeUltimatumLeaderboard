export function MedalIcon({ place }) {
  if (place === 1) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        {/* Pixel crown */}
        <rect x="2" y="3" width="2" height="2" fill="currentColor" />
        <rect x="7" y="2" width="2" height="3" fill="currentColor" />
        <rect x="12" y="3" width="2" height="2" fill="currentColor" />
        <rect x="2" y="5" width="12" height="6" fill="currentColor" />
        <rect x="4" y="6" width="2" height="2" fill="#120624" opacity="0.35" />
        <rect x="10" y="6" width="2" height="2" fill="#120624" opacity="0.35" />
        <rect x="2" y="12" width="12" height="2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {/* Pixel star medal */}
      <rect x="7" y="1" width="2" height="14" fill="currentColor" />
      <rect x="1" y="6" width="14" height="2" fill="currentColor" />
      <rect x="4" y="4" width="8" height="7" fill="currentColor" />
      <rect x="3" y="11" width="3" height="4" fill="currentColor" />
      <rect x="10" y="11" width="3" height="4" fill="currentColor" />
      <rect x="6" y="6" width="4" height="3" fill="#120624" opacity="0.25" />
    </svg>
  );
}
