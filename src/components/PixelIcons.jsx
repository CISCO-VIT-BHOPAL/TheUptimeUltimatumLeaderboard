/**
 * Crisp pixel-art SVG icons matching "The Uptime Ultimatum" event banner.
 */

export function OrderUpIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Back green card */}
      <rect x="2" y="3" width="8" height="10" fill="#1e9e5a" />
      <rect x="1" y="4" width="1" height="8" fill="#120624" />
      <rect x="2" y="2" width="8" height="1" fill="#120624" />
      <rect x="3" y="4" width="6" height="8" fill="#a7f3d0" />
      {/* Front white/red card */}
      <rect x="6" y="4" width="8" height="10" fill="#fff8e7" />
      <rect x="5" y="4" width="1" height="10" fill="#120624" />
      <rect x="14" y="4" width="1" height="10" fill="#120624" />
      <rect x="6" y="3" width="8" height="1" fill="#120624" />
      <rect x="6" y="14" width="8" height="1" fill="#120624" />
      {/* Red cross / diamond on card */}
      <rect x="9" y="6" width="2" height="6" fill="#ff3355" />
      <rect x="7" y="8" width="6" height="2" fill="#ff3355" />
    </svg>
  );
}

export function HandsUpIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Outline */}
      <rect x="5" y="1" width="6" height="1" fill="#120624" />
      <rect x="3" y="2" width="2" height="6" fill="#120624" />
      <rect x="11" y="2" width="2" height="5" fill="#120624" />
      <rect x="13" y="6" width="1" height="4" fill="#120624" />
      <rect x="2" y="7" width="1" height="4" fill="#120624" />
      <rect x="4" y="14" width="8" height="1" fill="#120624" />
      {/* Fingers & palm */}
      <rect x="5" y="2" width="1" height="5" fill="#e6f4ff" />
      <rect x="7" y="2" width="1" height="5" fill="#ffffff" />
      <rect x="9" y="2" width="1" height="5" fill="#e6f4ff" />
      <rect x="11" y="3" width="1" height="4" fill="#d0e8ff" />
      {/* Palm */}
      <rect x="4" y="7" width="8" height="7" fill="#ffffff" />
      <rect x="3" y="8" width="1" height="3" fill="#d0e8ff" />
      <rect x="12" y="7" width="1" height="3" fill="#b8d9ff" />
      {/* Shading */}
      <rect x="6" y="2" width="1" height="5" fill="#9bc7ff" />
      <rect x="8" y="2" width="1" height="5" fill="#9bc7ff" />
      <rect x="10" y="2" width="1" height="5" fill="#9bc7ff" />
      <rect x="5" y="12" width="6" height="2" fill="#cde4ff" />
    </svg>
  );
}

export function BeatTheClockIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Top button */}
      <rect x="6" y="1" width="4" height="1" fill="#120624" />
      <rect x="7" y="2" width="2" height="1" fill="#ffd426" />
      {/* Red outer ring */}
      <rect x="4" y="3" width="8" height="1" fill="#120624" />
      <rect x="3" y="4" width="10" height="9" fill="#e11d48" />
      <rect x="2" y="5" width="1" height="7" fill="#120624" />
      <rect x="13" y="5" width="1" height="7" fill="#120624" />
      <rect x="4" y="13" width="8" height="1" fill="#120624" />
      {/* Clock face */}
      <rect x="4" y="5" width="8" height="7" fill="#fff8e7" />
      <rect x="5" y="4" width="6" height="9" fill="#fff8e7" />
      {/* Hands */}
      <rect x="7" y="5" width="2" height="4" fill="#120624" />
      <rect x="8" y="8" width="3" height="2" fill="#e11d48" />
    </svg>
  );
}

export function CrackTheClueIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Lens frame */}
      <rect x="4" y="1" width="6" height="1" fill="#120624" />
      <rect x="2" y="2" width="2" height="2" fill="#120624" />
      <rect x="10" y="2" width="2" height="2" fill="#120624" />
      <rect x="1" y="4" width="1" height="4" fill="#120624" />
      <rect x="12" y="4" width="1" height="4" fill="#120624" />
      <rect x="2" y="8" width="2" height="2" fill="#120624" />
      <rect x="4" y="10" width="5" height="1" fill="#120624" />
      {/* Rim */}
      <rect x="4" y="2" width="6" height="8" fill="#64748b" />
      <rect x="2" y="4" width="10" height="4" fill="#64748b" />
      {/* Cyan glass */}
      <rect x="4" y="3" width="6" height="6" fill="#00e5ff" />
      <rect x="3" y="4" width="8" height="4" fill="#00e5ff" />
      {/* Shine */}
      <rect x="4" y="4" width="2" height="2" fill="#ffffff" />
      {/* Handle */}
      <rect x="9" y="9" width="2" height="2" fill="#b45309" />
      <rect x="11" y="11" width="2" height="2" fill="#d97706" />
      <rect x="13" y="13" width="2" height="2" fill="#92400e" />
    </svg>
  );
}

export function RealOrFakeIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Outer frame */}
      <rect x="2" y="1" width="12" height="1" fill="#120624" />
      <rect x="1" y="2" width="1" height="12" fill="#120624" />
      <rect x="14" y="2" width="1" height="12" fill="#120624" />
      <rect x="2" y="14" width="12" height="1" fill="#120624" />
      {/* Green fill */}
      <rect x="2" y="2" width="12" height="12" fill="#22c55e" />
      <rect x="3" y="3" width="10" height="10" fill="#16a34a" />
      {/* White check */}
      <rect x="4" y="8" width="2" height="2" fill="#ffffff" />
      <rect x="6" y="10" width="2" height="2" fill="#ffffff" />
      <rect x="8" y="8" width="2" height="2" fill="#ffffff" />
      <rect x="10" y="6" width="2" height="2" fill="#ffffff" />
      <rect x="11" y="4" width="2" height="2" fill="#ffffff" />
    </svg>
  );
}

export function GuessItIn3Icon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Die border */}
      <rect x="2" y="1" width="12" height="1" fill="#120624" />
      <rect x="1" y="2" width="1" height="12" fill="#120624" />
      <rect x="14" y="2" width="1" height="12" fill="#120624" />
      <rect x="2" y="14" width="12" height="1" fill="#120624" />
      {/* Cream die face */}
      <rect x="2" y="2" width="12" height="12" fill="#fff8e7" />
      <rect x="2" y="12" width="12" height="2" fill="#e2d9c5" />
      {/* 3 red pips diagonal */}
      <rect x="4" y="4" width="2" height="2" fill="#e11d48" />
      <rect x="7" y="7" width="2" height="2" fill="#e11d48" />
      <rect x="10" y="10" width="2" height="2" fill="#e11d48" />
    </svg>
  );
}

export function GameIcon({ gameNumber, size = 24, className = '' }) {
  const icons = [OrderUpIcon, HandsUpIcon, BeatTheClockIcon, CrackTheClueIcon, RealOrFakeIcon, GuessItIn3Icon];
  const index = Math.max(0, Math.floor(Number(gameNumber) || 1) - 1) % icons.length;
  const Icon = icons[index];
  return <Icon size={size} className={className} />;
}

export function TerminalPixelIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="2" width="14" height="12" fill="#ffd426" />
      <rect x="0" y="3" width="1" height="10" fill="#120624" />
      <rect x="15" y="3" width="1" height="10" fill="#120624" />
      <rect x="1" y="1" width="14" height="1" fill="#120624" />
      <rect x="1" y="14" width="14" height="1" fill="#120624" />
      <rect x="2" y="3" width="12" height="10" fill="#170b36" />
      {/* >_ */}
      <rect x="4" y="5" width="1" height="1" fill="#00e5ff" />
      <rect x="5" y="6" width="1" height="1" fill="#00e5ff" />
      <rect x="6" y="7" width="1" height="1" fill="#00e5ff" />
      <rect x="5" y="8" width="1" height="1" fill="#00e5ff" />
      <rect x="4" y="9" width="1" height="1" fill="#00e5ff" />
      <rect x="8" y="9" width="4" height="1" fill="#ffd426" />
    </svg>
  );
}

export function HourglassPixelIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="1" width="10" height="2" fill="#ffd426" />
      <rect x="4" y="3" width="8" height="3" fill="#ff3df0" />
      <rect x="5" y="4" width="6" height="2" fill="#fff8e7" />
      <rect x="6" y="6" width="4" height="2" fill="#00e5ff" />
      <rect x="7" y="8" width="2" height="2" fill="#ffd426" />
      <rect x="5" y="10" width="6" height="3" fill="#ff3df0" />
      <rect x="4" y="11" width="8" height="2" fill="#ffd426" />
      <rect x="3" y="13" width="10" height="2" fill="#ffd426" />
    </svg>
  );
}

export function PixelSparkleIcon({ size = 18, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="5" y="0" width="2" height="12" fill="#ffd426" />
      <rect x="0" y="5" width="12" height="2" fill="#ffd426" />
      <rect x="3" y="3" width="6" height="6" fill="#ffaa00" />
      <rect x="4" y="4" width="4" height="4" fill="#fff8e7" />
    </svg>
  );
}

export function PixelLockIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="2" width="6" height="2" fill="currentColor" />
      <rect x="4" y="4" width="2" height="3" fill="currentColor" />
      <rect x="10" y="4" width="2" height="3" fill="currentColor" />
      <rect x="2" y="7" width="12" height="8" fill="currentColor" />
      <rect x="7" y="10" width="2" height="3" fill="#120624" />
    </svg>
  );
}

export function PixelEditIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="11" y="1" width="3" height="3" fill="currentColor" />
      <rect x="9" y="3" width="3" height="3" fill="currentColor" />
      <rect x="7" y="5" width="3" height="3" fill="currentColor" />
      <rect x="5" y="7" width="3" height="3" fill="currentColor" />
      <rect x="3" y="9" width="3" height="3" fill="currentColor" />
      <rect x="2" y="12" width="3" height="2" fill="currentColor" />
    </svg>
  );
}

export function PixelDownloadIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="7" y="1" width="2" height="8" fill="currentColor" />
      <rect x="4" y="6" width="2" height="2" fill="currentColor" />
      <rect x="10" y="6" width="2" height="2" fill="currentColor" />
      <rect x="6" y="8" width="4" height="2" fill="currentColor" />
      <rect x="2" y="12" width="12" height="2" fill="currentColor" />
      <rect x="2" y="10" width="2" height="2" fill="currentColor" />
      <rect x="12" y="10" width="2" height="2" fill="currentColor" />
    </svg>
  );
}
