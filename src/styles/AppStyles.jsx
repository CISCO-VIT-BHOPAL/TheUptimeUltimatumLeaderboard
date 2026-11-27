const APP_CSS = `
:root {
  color-scheme: dark;

  --bg-deep: #070311;
  --bg-mid: #120728;
  --bg-elevated: #1b0e39;
  --bg-glass: rgba(24, 13, 50, 0.78);
  --bg-glass-strong: rgba(19, 10, 42, 0.92);

  --border-subtle: rgba(182, 136, 255, 0.22);
  --border-glow: rgba(210, 168, 255, 0.48);

  --text-primary: #faf7ff;
  --text-secondary: #cfc3ee;
  --text-muted: #9f92c7;

  --accent-lavender: #dfb8ff;
  --accent-purple: #9d5cff;
  --accent-magenta: #d46bff;
  --accent-cyan: #72e2ff;

  --gold: #f6c945;
  --gold-soft: rgba(246, 201, 69, 0.2);
  --silver: #dde6f5;
  --silver-soft: rgba(221, 230, 245, 0.18);
  --bronze: #e5965f;
  --bronze-soft: rgba(229, 150, 95, 0.2);

  --success: #4ade80;
  --danger: #ff7a90;
  --danger-bg: rgba(255, 92, 122, 0.14);

  --font-display: 'Barlow Condensed', 'Arial Narrow', 'Segoe UI', system-ui, sans-serif;
  --font-sans: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 22px;
  --radius-pill: 9999px;

  --focus-ring: #f0d4ff;
  --axis-origin: min(268px, 31vw);

  view-transition-name: none;
}

[hidden]:not(.top3-spotlight, .game-spotlight) {
  display: none !important;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  font-size: 16px;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-height: 100dvh;
  font-family: var(--font-sans);
  color: var(--text-primary);
  background-color: var(--bg-deep);
  background-image:
    radial-gradient(ellipse 75% 55% at 78% 12%, rgba(132, 62, 245, 0.26), transparent 65%),
    radial-gradient(ellipse 65% 55% at 15% 82%, rgba(176, 88, 255, 0.16), transparent 65%),
    radial-gradient(circle at 50% 0%, #1c0c3d 0%, #090416 62%, #05020d 100%);
  background-attachment: fixed;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}

.visually-hidden:where(:not(:focus-within, :active)) {
  position: absolute !important;
  clip-path: inset(50%) !important;
  overflow: hidden !important;
  width: 1px !important;
  height: 1px !important;
  margin: -1px !important;
  padding: 0 !important;
  border: 0 !important;
  white-space: nowrap !important;
}

.skip-link:focus-visible {
  position: fixed;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 999;
  padding: 0.65rem 1rem;
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
  color: var(--text-primary);
  border: 2px solid var(--focus-ring);
  text-decoration: none;
  font-weight: 600;
}

:where(a:any-link, button, input, select, textarea, summary):focus-visible {
  outline: 2.5px solid var(--focus-ring);
  outline-offset: 2px;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

button {
  cursor: pointer;
}

::view-transition {
  pointer-events: none;
}

::view-transition-group(.team-bar) {
  animation-duration: 0.72s;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

::view-transition-new(.team-bar):only-child {
  animation: vt-slide-in 0.55s ease-out both;
}

::view-transition-old(.team-bar):only-child {
  animation: vt-slide-out 0.4s ease-in both;
}

@keyframes vt-slide-in {
  from {
    opacity: 0;
    translate: -28px 0;
  }
}

@keyframes vt-slide-out {
  to {
    opacity: 0;
    translate: 28px 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}

@media (forced-colors: active) {
  :root {
    --border-subtle: CanvasText;
    --border-glow: Highlight;
    --focus-ring: Highlight;
  }

  .capsule-bar,
  .podium-card,
  .board-panel,
  dialog {
    border: 1.5px solid CanvasText !important;
    background: Canvas !important;
  }
}

.ambient-backdrop {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.ambient-backdrop svg {
  width: 100%;
  height: 100%;
  opacity: 0.36;
}

@media (prefers-reduced-motion: no-preference) {
  .ambient-backdrop svg {
    animation: cosmic-drift 18s ease-in-out infinite alternate;
  }
}

@keyframes cosmic-drift {
  from {
    transform: scale(1) translate3d(0, 0, 0);
  }
  to {
    transform: scale(1.04) translate3d(0, -12px, 0);
  }
}

.app-shell {
  position: relative;
  z-index: 1;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.top-bar {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
  padding: clamp(1.05rem, 2.4vw, 1.65rem) clamp(1rem, 3vw, 2.5rem) 0.25rem;
}

.event-title-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.15rem;
  min-width: 0;
}

.event-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3.3vw, 2.65rem);
  font-weight: 800;
  letter-spacing: 0.03em;
  line-height: 0.96;
  text-transform: uppercase;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.3em;
}

.event-title .title-solid {
  color: #ffffff;
  text-shadow: 0 0 24px rgba(255, 255, 255, 0.18);
}

.event-title .title-gradient {
  background: linear-gradient(95deg, #f3dcff 0%, #cf98ff 52%, #a864ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.event-kicker {
  margin: 0;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.event-kicker strong {
  color: var(--accent-magenta);
  font-weight: 700;
}

.header-actions {
  justify-self: end;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.65rem;
  flex-shrink: 0;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.38rem 0.78rem;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(182, 136, 255, 0.24);
  background: rgba(25, 13, 52, 0.72);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--success);
  box-shadow: 0 0 8px var(--success);
}

@media (prefers-reduced-motion: no-preference) {
  .live-dot {
    animation: pulse-dot 2.2s ease-in-out infinite;
  }
}

@keyframes pulse-dot {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.82);
  }
}

.btn-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.48rem;
  min-height: 40px;
  padding: 0.5rem 1.05rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-glow);
  background: rgba(25, 14, 52, 0.86);
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.15s ease;
}

.btn-pill:hover {
  background: rgba(58, 30, 114, 0.78);
  border-color: rgba(228, 190, 255, 0.72);
  box-shadow: 0 0 22px rgba(157, 92, 255, 0.3);
}

.btn-pill:active {
  transform: translateY(1px);
}

.btn-primary-glow {
  border: 1px solid rgba(242, 212, 255, 0.58);
  background: linear-gradient(100deg, #ecd0ff 0%, #c685ff 55%, #9d5cff 100%);
  color: #160730;
  font-weight: 700;
  box-shadow: 0 6px 26px rgba(173, 102, 255, 0.36);
}

.btn-primary-glow:hover {
  background: linear-gradient(100deg, #f6e6ff 0%, #d39cff 55%, #ac72ff 100%);
  color: #120528;
  box-shadow: 0 8px 30px rgba(188, 126, 255, 0.52);
}

.btn-ghost {
  border-color: rgba(182, 136, 255, 0.24);
  background: rgba(20, 11, 42, 0.65);
  color: var(--text-secondary);
}

.btn-danger-outline {
  border-color: rgba(255, 122, 144, 0.45);
  background: rgba(255, 92, 122, 0.1);
  color: #ffb8c4;
}

.btn-danger-outline:hover {
  background: rgba(255, 92, 122, 0.22);
  border-color: rgba(255, 135, 156, 0.75);
}

.btn-sm {
  min-height: 34px;
  padding: 0.32rem 0.78rem;
  font-size: 0.78rem;
}

.main-content {
  flex: 1;
  width: min(1240px, 100%);
  margin-inline: auto;
  padding: clamp(1rem, 2.5vw, 1.85rem) clamp(0.9rem, 2.5vw, 2rem) 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.board-hero-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  flex-wrap: wrap;
}

.game-headline-group {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}

.game-number-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  align-self: flex-start;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-pill);
  background: rgba(157, 92, 255, 0.16);
  border: 1px solid rgba(196, 150, 255, 0.34);
  color: var(--accent-lavender);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.board-heading-display {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2rem, 4.2vw, 3.15rem);
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #ffffff;
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.board-heading-display .heading-muted {
  color: rgba(214, 184, 255, 0.56);
  font-weight: 700;
}

.game-subtitle-line {
  margin: 0;
  font-size: 0.86rem;
  color: var(--text-secondary);
}

.game-stepper-row {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  flex-wrap: wrap;
}

.game-stepper {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.nudge-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.board-panel {
  position: relative;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
  background:
    radial-gradient(ellipse 85% 50% at 50% 0%, rgba(124, 58, 237, 0.16), transparent 65%),
    var(--bg-glass);
  backdrop-filter: blur(18px);
  padding: clamp(1rem, 2.2vw, 1.7rem);
  box-shadow:
    0 24px 64px rgba(4, 1, 14, 0.68),
    inset 0 1px 0 rgba(235, 210, 255, 0.12);
  overflow: hidden;
}

.board-stage {
  position: relative;
  min-height: 360px;
}

.axis-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.72rem;
  margin-bottom: 0.85rem;
  border-bottom: 1px solid rgba(182, 136, 255, 0.18);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.axis-rank-label {
  padding-left: 0.85rem;
}

.axis-score-label {
  padding-right: 0.85rem;
}

.is-member-mode .axis-header {
  padding-right: 268px;
}

.is-member-mode .chart-canvas {
  --member-controls-w: 268px;
}

.is-member-mode .leaderboard-list {
  gap: 0.54rem;
}

.is-member-mode .capsule-bar {
  min-height: 48px;
}

.chart-canvas {
  position: relative;
}

.chart-gridlines {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--axis-origin);
  right: 0;
  pointer-events: none;
}

.is-member-mode .chart-gridlines {
  right: var(--member-controls-w, 0px);
}

.gridline {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: linear-gradient(180deg, rgba(226, 198, 255, 0.2), rgba(182, 136, 255, 0.05));
}

.gridline[data-index='2'] {
  background: linear-gradient(180deg, rgba(235, 215, 255, 0.45), rgba(182, 136, 255, 0.14));
}

.leaderboard-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.68rem;
  position: relative;
  z-index: 1;
}

.team-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  view-transition-class: team-bar;
}

@keyframes row-cascade-in {
  from {
    opacity: 0;
    translate: -22px 0;
  }
}

@keyframes leader-sheen {
  0% {
    transform: translateX(-140%) skewX(-22deg);
  }
  42%,
  100% {
    transform: translateX(360%) skewX(-22deg);
  }
}

@keyframes score-num-glow {
  0% {
    transform: scale(1);
    text-shadow: 0 0 16px rgba(196, 134, 255, 0.45);
  }
  45% {
    transform: scale(1.16);
    text-shadow: 0 0 28px rgba(242, 200, 255, 0.95);
  }
  100% {
    transform: scale(1);
    text-shadow: 0 0 16px rgba(196, 134, 255, 0.45);
  }
}

@keyframes score-pulse {
  0% {
    box-shadow:
      0 0 0 0 rgba(212, 107, 255, 0.7),
      0 6px 20px rgba(5, 2, 16, 0.45);
  }
  45% {
    box-shadow:
      0 0 0 3px rgba(223, 184, 255, 0.7),
      0 0 34px rgba(182, 118, 255, 0.55);
  }
  100% {
    box-shadow:
      0 0 0 0 rgba(223, 184, 255, 0),
      0 6px 20px rgba(5, 2, 16, 0.45);
  }
}

.bar-track {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.capsule-bar {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: calc(var(--axis-origin) + (100% - var(--axis-origin)) * var(--score-ratio, 0));
  min-width: var(--axis-origin);
  max-width: 100%;
  min-height: 54px;
  padding: 0.45rem 1.25rem 0.45rem 0.65rem;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(182, 136, 255, 0.22);
  background: linear-gradient(
    90deg,
    rgba(28, 18, 54, 0.94) 0%,
    rgba(52, 31, 96, 0.88) 55%,
    rgba(92, 48, 166, 0.82) 100%
  );
  box-shadow:
    0 6px 20px rgba(5, 2, 16, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease;
}

.bar-tip-flare {
  position: absolute;
  top: 50%;
  right: 4px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  transform: translateY(-50%) scale(0.8);
  background: radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(223, 184, 255, 0.55) 45%, transparent 75%);
  box-shadow: 0 0 12px rgba(223, 184, 255, 0.5);
  opacity: 0;
  pointer-events: none;
  z-index: 1;
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.leaderboard-list[data-racing='true'] .bar-tip-flare {
  opacity: 0.45;
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated .bar-tip-flare,
.leaderboard-list[data-racing='true'] .capsule-bar.is-rank-climbed .bar-tip-flare {
  opacity: 1;
  width: 22px;
  height: 22px;
  right: 2px;
  background: radial-gradient(circle, #ffffff 0%, #72e2ff 38%, rgba(212, 107, 255, 0.7) 68%, transparent 100%);
  box-shadow:
    0 0 16px rgba(255, 255, 255, 0.95),
    0 0 28px rgba(114, 226, 255, 0.85),
    0 0 42px rgba(212, 107, 255, 0.65);
  animation: tip-orb-pulse 0.9s ease-in-out infinite alternate;
}

@keyframes tip-orb-pulse {
  from {
    transform: translateY(-50%) scale(0.9);
  }
  to {
    transform: translateY(-50%) scale(1.22);
  }
}

.team-row.is-overtaking {
  position: relative;
  z-index: 4;
}

.rank-move-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  line-height: 1;
  font-weight: 800;
  flex-shrink: 0;
}

.rank-move-tag.is-up {
  color: #4ade80;
  text-shadow: 0 0 10px rgba(74, 222, 128, 0.85);
  animation: rank-arrow-bob 0.8s ease-in-out infinite alternate;
}

.rank-move-tag.is-down {
  color: #fb923c;
  text-shadow: 0 0 8px rgba(251, 146, 60, 0.65);
}

@keyframes rank-arrow-bob {
  from {
    transform: translateY(1px);
  }
  to {
    transform: translateY(-2px);
  }
}

/* During race, rAF drives --score-ratio every frame at 60fps: disable width CSS transition so bars never lag */
.leaderboard-list[data-racing='true'] .capsule-bar,
.leaderboard-list[data-racing='true'] .capsule-bar::before {
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.leaderboard-list[data-racing='true'] .team-row {
  animation: none;
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated .bar-score {
  color: #ffffff;
  text-shadow:
    0 0 14px rgba(114, 226, 255, 0.85),
    0 0 26px rgba(236, 174, 255, 0.9);
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated::after {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 38%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.16) 50%,
    rgba(114, 226, 255, 0.28) 85%,
    transparent 100%
  );
  pointer-events: none;
  animation: leader-sheen 1.5s linear infinite;
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated {
  border-color: rgba(114, 226, 255, 0.62);
  box-shadow:
    0 0 0 2px rgba(196, 150, 255, 0.45),
    0 0 28px rgba(157, 92, 255, 0.55);
}

@media (prefers-reduced-motion: no-preference) {
  .team-row {
    animation: row-cascade-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
    animation-delay: calc(var(--row-index, 0) * 55ms);
  }

  .capsule-bar {
    transition:
      width 1.05s cubic-bezier(0.22, 1, 0.36, 1),
      translate 0.25s cubic-bezier(0.22, 1, 0.36, 1),
      border-color 0.25s ease,
      box-shadow 0.25s ease;
  }

  .leaderboard-list[data-racing='true'] .capsule-bar,
  .leaderboard-list[data-racing='true'] .capsule-bar::before {
    transition:
      border-color 0.25s ease,
      box-shadow 0.25s ease;
  }

  .leaderboard-list[data-racing='true'] .team-row {
    animation: none;
  }

  .team-row:hover .capsule-bar {
    translate: 5px 0;
    border-color: rgba(214, 172, 255, 0.48);
  }

  .capsule-bar[data-medal='1']:not(.is-score-updated)::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: 34%;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 240, 184, 0.14) 50%,
      transparent 100%
    );
    pointer-events: none;
    animation: leader-sheen 5.5s ease-in-out infinite;
  }

  .capsule-bar.is-rank-climbed {
    animation: score-pulse 1.6s ease-out;
  }
}

.capsule-bar[data-medal='1'] {
  border-color: rgba(246, 201, 69, 0.54);
  background: linear-gradient(
    90deg,
    rgba(54, 41, 22, 0.94) 0%,
    rgba(72, 44, 114, 0.88) 45%,
    rgba(116, 62, 198, 0.86) 100%
  );
  box-shadow:
    0 8px 28px rgba(246, 201, 69, 0.14),
    0 6px 22px rgba(6, 2, 18, 0.55),
    inset 0 1px 0 rgba(255, 232, 163, 0.22);
}

.capsule-bar[data-medal='2'] {
  border-color: rgba(221, 230, 245, 0.42);
  background: linear-gradient(
    90deg,
    rgba(40, 40, 66, 0.94) 0%,
    rgba(62, 40, 108, 0.88) 48%,
    rgba(104, 56, 184, 0.84) 100%
  );
  box-shadow:
    0 6px 22px rgba(6, 2, 18, 0.52),
    inset 0 1px 0 rgba(235, 242, 255, 0.16);
}

.capsule-bar[data-medal='3'] {
  border-color: rgba(229, 150, 95, 0.44);
  background: linear-gradient(
    90deg,
    rgba(56, 33, 30, 0.94) 0%,
    rgba(64, 38, 104, 0.88) 48%,
    rgba(96, 52, 174, 0.84) 100%
  );
  box-shadow:
    0 6px 22px rgba(6, 2, 18, 0.52),
    inset 0 1px 0 rgba(255, 205, 168, 0.15);
}

.capsule-bar.is-rank-climbed {
  box-shadow:
    0 0 0 2px rgba(223, 184, 255, 0.65),
    0 0 30px rgba(182, 118, 255, 0.45);
}

.bar-identity {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.72rem;
  min-width: 0;
  flex: 1;
}

.rank-badge {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.rank-badge.medal-1 {
  background: radial-gradient(circle at 32% 28%, #ffe999, #d99f18 78%);
  color: #2c1a00;
  border-color: rgba(255, 236, 170, 0.9);
  box-shadow: 0 0 14px rgba(246, 201, 69, 0.45);
}

.rank-badge.medal-2 {
  background: radial-gradient(circle at 32% 28%, #ffffff, #96a3b8 80%);
  color: #161d29;
  border-color: rgba(240, 245, 255, 0.85);
  box-shadow: 0 0 12px rgba(221, 230, 245, 0.3);
}

.rank-badge.medal-3 {
  background: radial-gradient(circle at 32% 28%, #ffc89c, #b55e28 80%);
  color: #291000;
  border-color: rgba(255, 202, 160, 0.85);
  box-shadow: 0 0 12px rgba(229, 150, 95, 0.3);
}

.rank-badge svg {
  width: 19px;
  height: 19px;
}

.team-name-text {
  font-size: clamp(0.92rem, 1.3vw, 1.05rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-score-wrap {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

.bar-score {
  font-family: var(--font-display);
  font-size: clamp(1.22rem, 1.9vw, 1.48rem);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  color: #e7c8ff;
  text-shadow: 0 0 16px rgba(196, 134, 255, 0.45);
  line-height: 1;
}

.capsule-bar[data-medal='1'] .bar-score {
  color: #ffe89e;
  text-shadow: 0 0 18px rgba(246, 201, 69, 0.42);
}

.member-row-controls {
  width: 256px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.36rem;
}

.nudge-btn {
  min-width: 34px;
  min-height: 36px;
  padding: 0 0.42rem;
  border-radius: 10px;
  border: 1px solid rgba(182, 136, 255, 0.26);
  background: rgba(27, 15, 56, 0.9);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.nudge-btn:hover {
  background: rgba(98, 52, 178, 0.55);
  border-color: var(--border-glow);
  color: #ffffff;
}

.inline-score-input {
  width: 74px;
  min-height: 36px;
  padding: 0.3rem 0.45rem;
  border-radius: 10px;
  border: 1px solid rgba(182, 136, 255, 0.34);
  background: rgba(11, 5, 25, 0.92);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.inline-score-input:hover {
  border-color: var(--border-glow);
}

.icon-edit-btn {
  min-width: 36px;
  min-height: 36px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid rgba(182, 136, 255, 0.24);
  background: rgba(27, 15, 56, 0.75);
  color: var(--accent-lavender);
}

.icon-edit-btn:hover {
  background: rgba(157, 92, 255, 0.28);
  border-color: var(--border-glow);
}

.draft-delta-tag {
  padding: 0.12rem 0.42rem;
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  background: rgba(246, 201, 69, 0.16);
  border: 1px solid rgba(246, 201, 69, 0.45);
  color: #fde68a;
}

.top3-spotlight {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: clamp(1rem, 2.5vw, 2rem) 0.5rem;
  min-height: 410px;
  opacity: 1;
  transition:
    display,
    opacity 0.42s ease-out,
    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  transition-behavior: allow-discrete;
}

@starting-style {
  .top3-spotlight {
    opacity: 0;
    transform: scale(0.96);
  }
}

.top3-spotlight[hidden] {
  display: none;
  opacity: 0;
}

.spotlight-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.spotlight-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.25rem 0.85rem;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(246, 201, 69, 0.45);
  background: rgba(246, 201, 69, 0.12);
  color: #fde68a;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.spotlight-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 4.5vw, 3.3rem);
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: linear-gradient(95deg, #ffffff 0%, #f5d8ff 50%, #c685ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.podium-grid {
  width: 100%;
  max-width: 900px;
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  gap: 1.1rem;
}

.podium-card {
  position: relative;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(182, 136, 255, 0.28);
  background: linear-gradient(175deg, rgba(44, 24, 88, 0.88), rgba(18, 9, 39, 0.94));
  padding: 1.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
  box-shadow: 0 20px 50px rgba(4, 1, 16, 0.55);
}

.podium-card[data-place='1'] {
  order: 2;
  min-height: 256px;
  justify-content: center;
  border-color: rgba(246, 201, 69, 0.68);
  background:
    radial-gradient(circle at 50% 0%, rgba(246, 201, 69, 0.22), transparent 65%),
    linear-gradient(175deg, rgba(64, 42, 92, 0.94), rgba(22, 11, 46, 0.96));
  box-shadow:
    0 24px 64px rgba(246, 201, 69, 0.16),
    0 0 36px rgba(157, 92, 255, 0.28);
}

.podium-card[data-place='2'] {
  order: 1;
  min-height: 214px;
  justify-content: center;
  border-color: rgba(221, 230, 245, 0.52);
  background:
    radial-gradient(circle at 50% 0%, rgba(221, 230, 245, 0.16), transparent 65%),
    linear-gradient(175deg, rgba(46, 36, 86, 0.9), rgba(20, 10, 42, 0.95));
}

.podium-card[data-place='3'] {
  order: 3;
  min-height: 194px;
  justify-content: center;
  border-color: rgba(229, 150, 95, 0.52);
  background:
    radial-gradient(circle at 50% 0%, rgba(229, 150, 95, 0.16), transparent 65%),
    linear-gradient(175deg, rgba(54, 34, 78, 0.9), rgba(20, 10, 42, 0.95));
}

@keyframes podium-rise {
  from {
    opacity: 0;
    transform: translateY(22px) scale(0.92);
  }
}

@keyframes crown-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .top3-spotlight:not([hidden]) .podium-card[data-place='3'] {
    animation: podium-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) 80ms backwards;
  }

  .top3-spotlight:not([hidden]) .podium-card[data-place='2'] {
    animation: podium-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) 180ms backwards;
  }

  .top3-spotlight:not([hidden]) .podium-card[data-place='1'] {
    animation: podium-rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) 280ms backwards;
  }

  .top3-spotlight:not([hidden]) .podium-card[data-place='1'] .podium-medal {
    animation: crown-float 3s ease-in-out infinite;
  }
}

.podium-medal {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 1.45rem;
  font-weight: 800;
}

.podium-card[data-place='1'] .podium-medal {
  width: 66px;
  height: 66px;
  background: radial-gradient(circle at 30% 25%, #fff2b2, #d89b14 80%);
  color: #2c1a00;
  box-shadow: 0 0 28px rgba(246, 201, 69, 0.55);
}

.podium-card[data-place='2'] .podium-medal {
  background: radial-gradient(circle at 30% 25%, #ffffff, #95a3b8 80%);
  color: #161d29;
  box-shadow: 0 0 22px rgba(221, 230, 245, 0.35);
}

.podium-card[data-place='3'] .podium-medal {
  background: radial-gradient(circle at 30% 25%, #ffd2ae, #b55e28 80%);
  color: #291000;
  box-shadow: 0 0 22px rgba(229, 150, 95, 0.35);
}

.podium-medal svg {
  width: 28px;
  height: 28px;
}

.podium-rank-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.podium-team-name {
  margin: 0;
  font-size: clamp(1.12rem, 1.9vw, 1.42rem);
  font-weight: 700;
  color: #ffffff;
  word-break: break-word;
}

.podium-score {
  font-family: var(--font-display);
  font-size: clamp(1.85rem, 3vw, 2.55rem);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--accent-lavender);
  line-height: 1;
}

.podium-card[data-place='1'] .podium-score {
  color: #ffe89e;
}

.game-spotlight {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.9rem;
  min-height: 410px;
  padding: clamp(1.5rem, 4vw, 3rem) 1rem;
  opacity: 1;
  transition:
    display,
    opacity 0.38s ease-out,
    transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  transition-behavior: allow-discrete;
}

@starting-style {
  .game-spotlight {
    opacity: 0;
    transform: scale(0.92);
  }
}

.game-spotlight[hidden] {
  display: none;
  opacity: 0;
}

.game-spotlight-kicker {
  display: inline-flex;
  align-items: center;
  padding: 0.32rem 1rem;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(196, 150, 255, 0.45);
  background: rgba(157, 92, 255, 0.16);
  color: var(--accent-lavender);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.game-spotlight-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(4rem, 11vw, 7.2rem);
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 0.95;
  text-transform: uppercase;
  background: linear-gradient(100deg, #ffffff 0%, #f1d4ff 48%, #b36cff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 36px rgba(176, 102, 255, 0.42));
}

@keyframes game-title-pop {
  from {
    opacity: 0;
    transform: scale(0.86) translateY(14px);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .game-spotlight:not([hidden]) .game-spotlight-title {
    animation: game-title-pop 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards;
  }
}

.member-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  flex-wrap: wrap;
  padding: 0.85rem 1.1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: rgba(20, 10, 44, 0.82);
}

.member-toolbar-left,
.member-toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.member-dock {
  position: sticky;
  bottom: 0.9rem;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.9rem 1.25rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(210, 168, 255, 0.36);
  background: rgba(16, 8, 36, 0.94);
  backdrop-filter: blur(18px);
  box-shadow: 0 18px 46px rgba(4, 1, 14, 0.78);
}

.dock-status {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.86rem;
  color: var(--text-secondary);
}

.dock-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--success);
  flex-shrink: 0;
}

.dock-dot[data-dirty='true'] {
  background: var(--gold);
  box-shadow: 0 0 10px rgba(246, 201, 69, 0.8);
}

.dock-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.toggle-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.48rem;
  padding: 0.4rem 0.75rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: rgba(28, 15, 58, 0.75);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.toggle-chip input[type='checkbox'] {
  width: 16px;
  height: 16px;
  accent-color: var(--accent-purple);
}

.duration-group {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: rgba(14, 7, 30, 0.85);
}

.duration-btn {
  min-width: 34px;
  min-height: 28px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
}

.duration-btn[aria-pressed='true'] {
  background: rgba(157, 92, 255, 0.42);
  color: #ffffff;
}

dialog {
  margin: auto;
  width: min(460px, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  overflow-y: auto;
  padding: 0;
  border: 1px solid rgba(210, 168, 255, 0.36);
  border-radius: var(--radius-lg);
  background: linear-gradient(165deg, rgba(28, 15, 58, 0.97), rgba(13, 6, 30, 0.98));
  color: var(--text-primary);
  box-shadow: 0 28px 80px rgba(2, 0, 10, 0.85);
  opacity: 0;
  transition-property: opacity, transform, display, overlay;
  transition-duration: 0.26s;
  transition-timing-function: ease-out;
  transition-behavior: allow-discrete;
}

dialog:modal {
  overscroll-behavior: contain;
}

@media (prefers-reduced-motion: no-preference) {
  dialog {
    transform: scale(0.95) translateY(8px);
  }
}

:is(dialog[open]):where(:not([data-closing])) {
  opacity: 1;
}

@starting-style {
  :is(dialog[open]):where(:not([data-closing])) {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: no-preference) {
  :is(dialog[open]):where(:not([data-closing])) {
    transform: scale(1) translateY(0);
  }

  @starting-style {
    :is(dialog[open]):where(:not([data-closing])) {
      transform: scale(0.95) translateY(8px);
    }
  }
}

dialog::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background-color: rgba(4, 1, 14, 0);
  backdrop-filter: blur(0px);
  transition-property: background-color, backdrop-filter, display, overlay;
  transition-duration: 0.26s;
  transition-timing-function: ease-out;
  transition-behavior: allow-discrete;
}

:is(dialog[open]):where(:not([data-closing]))::backdrop {
  background-color: rgba(4, 1, 14, 0.72);
  backdrop-filter: blur(6px);
}

@starting-style {
  :is(dialog[open]):where(:not([data-closing]))::backdrop {
    background-color: rgba(4, 1, 14, 0);
    backdrop-filter: blur(0px);
  }
}

@media (prefers-reduced-motion: reduce) {
  dialog,
  dialog::backdrop {
    transition-duration: 0.1s;
  }
}

.dialog-inner {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.dialog-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  line-height: 1.05;
}

.dialog-sub {
  margin: 0.2rem 0 0;
  font-size: 0.84rem;
  color: var(--text-muted);
}

.dialog-close-btn {
  min-width: 36px;
  min-height: 36px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
  font-size: 1.25rem;
  line-height: 1;
}

.dialog-close-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.form-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-group label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.field-hint {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.input-control {
  width: 100%;
  min-height: 46px;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(182, 136, 255, 0.34);
  background: rgba(9, 4, 22, 0.88);
  color: #ffffff;
  font-size: max(1rem, 1em);
}

.input-with-action {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-action .input-control {
  padding-right: 4.5rem;
}

.password-toggle {
  position: absolute;
  right: 0.45rem;
  min-height: 32px;
  padding: 0.2rem 0.55rem;
  border-radius: 8px;
  border: 1px solid rgba(182, 136, 255, 0.25);
  background: rgba(34, 18, 70, 0.85);
  color: var(--accent-lavender);
  font-size: 0.74rem;
  font-weight: 600;
}

.error-msg {
  display: none;
  font-size: 0.8rem;
  color: #ff9fb0;
  margin-top: 0.15rem;
}

.input-control:is(:user-invalid, .user-invalid-fallback) {
  border-color: var(--danger);
  background: var(--danger-bg);
}

.input-control:is(:user-invalid, .user-invalid-fallback) ~ .error-msg,
.input-with-action:has(.input-control:is(:user-invalid, .user-invalid-fallback)) ~ .error-msg {
  display: block;
}

.form-alert {
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(255, 122, 144, 0.5);
  background: rgba(255, 92, 122, 0.14);
  color: #ffc2cd;
  font-size: 0.84rem;
}

.form-status {
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(93, 242, 186, 0.42);
  background: rgba(93, 242, 186, 0.1);
  color: #b7fce2;
  font-size: 0.84rem;
}

.field-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.text-link-btn {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent-lavender);
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.text-link-btn:hover {
  color: #ffffff;
}

.demo-cred-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px dashed rgba(196, 150, 255, 0.34);
  background: rgba(157, 92, 255, 0.08);
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.demo-cred-box code {
  font-family: var(--font-mono);
  color: var(--accent-lavender);
}

.scores-grid-6 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.scores-grid-6 .field-group {
  justify-content: space-between;
}

.dialog-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.35rem;
  flex-wrap: wrap;
}

.dialog-actions-end {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-left: auto;
}

.toast-region {
  position: fixed;
  top: 5.15rem;
  right: 1.25rem;
  z-index: 60;
  pointer-events: none;
}

.toast-item[popover] {
  position: fixed;
  inset: auto;
  top: calc(5.15rem + var(--toast-index, 0) * 4.25rem);
  right: 1.25rem;
  margin: 0;
  width: min(380px, calc(100vw - 2rem));
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  padding: 0.78rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid rgba(210, 168, 255, 0.42);
  background: rgba(22, 11, 48, 0.96);
  color: var(--text-primary);
  box-shadow: 0 14px 36px rgba(4, 1, 14, 0.72);
  font-size: 0.85rem;
  transition: top 0.25s ease;
}

.toast-item[popover]:not(:is(:popover-open, .\\:popover-open, .is-fallback-open)) {
  display: none;
}

.toast-item.toast-success {
  border-color: rgba(74, 222, 128, 0.52);
}

.toast-item.toast-error {
  border-color: rgba(255, 122, 144, 0.58);
}

.toast-close {
  min-width: 28px;
  min-height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1;
}

.empty-state {
  padding: 2.5rem 1rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.95rem;
}

@media (max-width: 960px) {
  .is-member-mode .axis-header {
    display: none;
  }

  .is-member-mode .chart-gridlines {
    display: none;
  }

  .is-member-mode .team-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }

  .is-member-mode .member-row-controls {
    width: 100%;
    justify-content: flex-start;
    padding-left: 0.5rem;
  }
}

@media (max-width: 520px) {
  .top-bar {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 0.75rem;
  }

  .top-bar-spacer {
    display: none;
  }

  .header-actions {
    justify-self: end;
  }
}

@media (max-width: 680px) {
  :root {
    --axis-origin: 100%;
  }

  .axis-header,
  .chart-gridlines {
    display: none;
  }

  .capsule-bar {
    width: 100%;
    min-width: 0;
  }

  .capsule-bar::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: calc(var(--score-ratio, 0) * 100%);
    border-radius: inherit;
    background: linear-gradient(90deg, rgba(157, 92, 255, 0.14), rgba(212, 107, 255, 0.28));
    pointer-events: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    .capsule-bar::before {
      transition: width 1.05s cubic-bezier(0.22, 1, 0.36, 1);
    }
  }

  .capsule-bar > * {
    position: relative;
    z-index: 1;
  }

  .podium-grid {
    grid-template-columns: 1fr;
  }

  .podium-card[data-place='1'],
  .podium-card[data-place='2'],
  .podium-card[data-place='3'] {
    order: initial;
    min-height: auto;
  }

  .scores-grid-6 {
    grid-template-columns: 1fr;
  }
}
`;

export function AppStyles() {
  return <style>{APP_CSS}</style>;
}
