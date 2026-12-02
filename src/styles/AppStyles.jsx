const APP_CSS = `
:root {
  color-scheme: dark;

  --bg-deep: #0d031f;
  --bg-mid: #1a073b;
  --bg-elevated: #280c56;
  --bg-glass: rgba(24, 8, 54, 0.9);
  --bg-glass-strong: rgba(18, 5, 42, 0.96);

  --border-subtle: rgba(164, 92, 255, 0.45);
  --border-glow: #00e5ff;

  --text-primary: #fff8ff;
  --text-secondary: #e2d4ff;
  --text-muted: #a98ee0;

  --accent-lavender: #dfb8ff;
  --accent-purple: #9d5cff;
  --accent-magenta: #ff3df0;
  --accent-cyan: #00e5ff;
  --accent-gold: #ffd426;
  --accent-amber: #ffaa00;
  --cream-bg: #fff8e7;
  --cream-ink: #17082e;

  --gold: #ffd426;
  --gold-soft: rgba(255, 212, 38, 0.22);
  --silver: #e2e8f0;
  --silver-soft: rgba(226, 232, 240, 0.2);
  --bronze: #fb923c;
  --bronze-soft: rgba(251, 146, 60, 0.22);

  --success: #4ade80;
  --danger: #ff4d6d;
  --danger-bg: rgba(255, 77, 109, 0.16);

  --font-pixel: 'Press Start 2P', monospace;
  --font-display: 'Silkscreen', 'Press Start 2P', monospace;
  --font-sans: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-pill: 4px;

  --pixel-shadow: 4px 4px 0 #080114;
  --pixel-shadow-lg: 6px 6px 0 #080114;

  --focus-ring: #ffd426;
  --axis-origin: min(276px, 32vw);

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

::selection {
  background: var(--accent-gold);
  color: #17082e;
  text-shadow: none;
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
    linear-gradient(180deg, rgba(10, 2, 26, 0.26), rgba(10, 2, 26, 0.48)),
    url('/retro-purple-arcade-lobby.png');
  background-size: cover;
  background-position: center center;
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
    border: 2px solid CanvasText !important;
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
  opacity: 0.75;
}

.app-shell {
  position: relative;
  z-index: 1;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

/* ── Header / Banner Frame ─────────────────────────────────────────────── */

.top-bar {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 440px) minmax(0, 1fr);
  align-items: center;
  gap: clamp(1rem, 3vw, 2.5rem);
  padding: 0.85rem clamp(1rem, 3vw, 2.5rem) 1rem;
}

.event-title-wrap {
  grid-column: 2;
  justify-self: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.2rem;
  min-width: 0;
}

.event-title-art-heading {
  margin: 0;
  width: clamp(240px, 23vw, 360px);
  max-width: 100%;
}

.event-title-art {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 8px 0 rgba(8, 1, 20, 0.5)) drop-shadow(0 0 22px rgba(255, 61, 240, 0.14));
}

.event-kicker {
  margin: 0.25rem 0 0;
  font-family: var(--font-display);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-gold);
}

.event-kicker strong {
  color: var(--accent-cyan);
}

.header-actions {
  grid-column: 3;
  justify-self: end;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.65rem;
  flex-shrink: 0;
}

.header-actions .btn-pill {
  min-height: 40px;
  padding: 0.48rem 0.9rem;
  background: linear-gradient(135deg, #1b083d, #35106d);
  border-color: var(--accent-cyan);
  box-shadow: 4px 4px 0 var(--accent-magenta), 6px 6px 0 #080114;
  font-size: 0.84rem;
  letter-spacing: 0.075em;
  white-space: nowrap;
}

.header-actions .btn-pill svg {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.36rem 0.72rem;
  border-radius: var(--radius-pill);
  border: 2px solid var(--accent-cyan);
  background: rgba(16, 6, 38, 0.92);
  box-shadow: 3px 3px 0 #080114;
  font-family: var(--font-display);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-primary);
}

.live-dot {
  width: 8px;
  height: 8px;
  background: var(--success);
  box-shadow: 0 0 8px var(--success);
}

@media (prefers-reduced-motion: no-preference) {
  .live-dot {
    animation: pulse-dot 2s steps(2, end) infinite;
  }
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

/* ── Arcade Buttons ────────────────────────────────────────────────────── */

.btn-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.48rem;
  min-height: 40px;
  padding: 0.45rem 1rem;
  border-radius: var(--radius-pill);
  border: 2px solid var(--accent-cyan);
  background: #230c4d;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none;
  box-shadow: var(--pixel-shadow);
  transition: transform 0.1s ease, box-shadow 0.1s ease, background-color 0.15s ease;
}

.btn-pill:hover {
  background: #361473;
  border-color: var(--accent-gold);
  transform: translate(-1px, -1px);
  box-shadow: 5px 5px 0 #080114;
}

.btn-pill:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 #080114;
}

.btn-primary-glow {
  border: 2px solid #120624;
  background: linear-gradient(180deg, #ffe24a 0%, #ffaa00 100%);
  color: #17082e;
  font-weight: 700;
  box-shadow: 4px 4px 0 #ff3df0, 6px 6px 0 #080114;
}

.btn-primary-glow:hover {
  background: linear-gradient(180deg, #fff078 0%, #ffc424 100%);
  border-color: #120624;
  color: #120624;
  box-shadow: 5px 5px 0 #00e5ff, 7px 7px 0 #080114;
}

.btn-ghost {
  border-color: rgba(182, 136, 255, 0.55);
  background: rgba(24, 9, 52, 0.85);
  color: var(--text-secondary);
}

.btn-danger-outline {
  border-color: var(--danger);
  background: rgba(255, 77, 109, 0.16);
  color: #ffc2cd;
}

.btn-danger-outline:hover {
  background: rgba(255, 77, 109, 0.3);
  border-color: #ff8fa3;
}

.btn-sm {
  min-height: 34px;
  padding: 0.3rem 0.72rem;
  font-size: 0.68rem;
}

/* ── Main Layout & Game Hero Bar ───────────────────────────────────────── */

.main-content {
  position: relative;
  z-index: 1;
  flex: 1;
  width: min(1240px, 100%);
  margin-inline: auto;
  padding: clamp(0.5rem, 1.2vw, 0.9rem) clamp(0.9rem, 2.5vw, 2rem) 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.board-hero-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.arcade-wheel-art {
  position: absolute;
  top: calc(-1 * clamp(3.6rem, 4vw, 4.3rem));
  left: 50%;
  right: auto;
  z-index: 2;
  display: block;
  width: clamp(56px, 4vw, 72px);
  height: auto;
  transform: translateX(-50%);
  opacity: 0.96;
  pointer-events: none;
  filter: drop-shadow(4px 5px 0 rgba(8, 1, 20, 0.7));
}

.game-badge-card {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.4rem 0.78rem;
  background: var(--cream-bg);
  color: var(--cream-ink);
  border: 3px solid var(--accent-amber);
  box-shadow: 4px 4px 0 #ff3df0, 7px 7px 0 #080114;
}

.game-badge-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background: #17082e;
  border: 2px solid var(--accent-amber);
  flex-shrink: 0;
}

.game-badge-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.game-badge-round {
  font-family: var(--font-display);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #7c2d12;
}

.board-heading-display {
  margin: 0;
  font-family: var(--font-pixel);
  font-size: clamp(0.92rem, 1.8vw, 1.32rem);
  font-weight: 400;
  line-height: 1.25;
  text-transform: uppercase;
  color: #17082e;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.motto-strip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.38rem 0.7rem;
  background: #140530;
  border: 2px solid var(--accent-cyan);
  box-shadow: 4px 4px 0 #080114;
  font-family: var(--font-display);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent-cyan);
}

.game-stepper-row {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}

.game-stepper {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.nudge-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

/* ── Board Panel ───────────────────────────────────────────────────────── */

.board-panel {
  position: relative;
  border-radius: var(--radius-lg);
  border: 3px solid var(--accent-magenta);
  background: var(--bg-glass);
  padding: clamp(1rem, 2.2vw, 1.65rem);
  box-shadow:
    inset 0 0 0 2px rgba(0, 229, 255, 0.25),
    0 0 32px rgba(255, 61, 240, 0.16),
    var(--pixel-shadow-lg);
  overflow: hidden;
}

.main-content:not(.is-member-mode) .board-panel {
  overflow: visible;
  padding: 0.7rem 0.9rem 0.65rem;
  background-color: #100326;
  background-image:
    linear-gradient(rgba(130, 62, 180, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(130, 62, 180, 0.12) 1px, transparent 1px),
    radial-gradient(ellipse at 50% 0%, rgba(255, 61, 240, 0.12), transparent 64%),
    linear-gradient(145deg, #190737, #0f0322 78%);
  background-size: 30px 30px, 30px 30px, auto, auto;
  border-color: var(--accent-magenta);
}

.main-content:not(.is-member-mode) .board-stage {
  min-height: 0;
  z-index: 1;
}

.main-content:not(.is-member-mode) .capsule-bar {
  min-height: 42px;
  border-radius: 4px;
}

.main-content:not(.is-member-mode) .axis-header {
  padding-bottom: 0.42rem;
  margin-bottom: 0.5rem;
  font-size: 0.66rem;
}

.main-content:not(.is-member-mode) .leaderboard-list {
  gap: 0.4rem;
}

.leaderboard-search-row {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.7rem;
  min-height: 38px;
  margin-bottom: 0.45rem;
}

.leaderboard-search {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: min(320px, 100%);
  min-width: 0;
  min-height: 38px;
  padding: 0 0.7rem;
  border: 2px solid rgba(0, 229, 255, 0.68);
  border-radius: var(--radius-sm);
  background: rgba(13, 3, 31, 0.96);
  box-shadow: 3px 3px 0 #080114;
  color: var(--accent-cyan);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.leaderboard-search:focus-within {
  border-color: var(--accent-gold);
  box-shadow: 0 0 0 2px rgba(255, 212, 38, 0.18), 3px 3px 0 #080114;
}

.leaderboard-search svg {
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.leaderboard-search input {
  width: 100%;
  min-width: 0;
  min-height: 32px;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-primary);
  font: 600 0.84rem var(--font-sans);
}

.leaderboard-search input::placeholder {
  color: #ad9bc9;
  opacity: 1;
}

.leaderboard-search-count {
  min-width: 58px;
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 0.62rem;
  letter-spacing: 0.035em;
  text-align: right;
  text-transform: uppercase;
  white-space: nowrap;
}

.leaderboard-pagination {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
  padding: 0.9rem 0.2rem 0.15rem;
  border-top: 1px dashed rgba(0, 229, 255, 0.35);
  color: var(--text-secondary);
  font-size: 0.84rem;
}

.leaderboard-pagination-range strong {
  color: var(--accent-gold);
  font-variant-numeric: tabular-nums;
}

.leaderboard-pagination-controls {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.leaderboard-page-btn {
  min-height: 40px;
  padding: 0.45rem 0.85rem;
  border: 2px solid var(--accent-cyan);
  border-radius: var(--radius-sm);
  background: #1a073b;
  color: var(--text-primary);
  box-shadow: 3px 3px 0 #080114;
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.035em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.leaderboard-page-btn:hover:not(:disabled) {
  background: var(--accent-cyan);
  color: #100326;
  transform: translateY(-1px);
}

.leaderboard-page-btn:disabled {
  opacity: 0.42;
  box-shadow: none;
  cursor: not-allowed;
}

.leaderboard-page-count {
  min-width: 82px;
  color: var(--accent-gold);
  font-family: var(--font-display);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-align: center;
  text-transform: uppercase;
  white-space: nowrap;
}

.board-stage {
  position: relative;
  min-height: 360px;
}

.pixel-mascot-pair {
  position: fixed;
  inset: auto 0 calc(env(safe-area-inset-bottom) + clamp(1rem, 3vh, 1.5rem));
  z-index: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 0 clamp(0.7rem, 2.5vw, 2.5rem);
  pointer-events: none;
}

.pixel-mascot {
  display: block;
  width: auto;
  height: clamp(112px, 20vh, 162px);
  max-width: clamp(92px, 10vw, 146px);
  object-fit: contain;
  object-position: bottom;
  opacity: 0.76;
  filter: drop-shadow(4px 4px 0 rgba(8, 1, 20, 0.7));
}

.axis-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.72rem;
  margin-bottom: 0.85rem;
  border-bottom: 2px dashed rgba(0, 229, 255, 0.32);
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-gold);
}

.axis-rank-label {
  padding-left: 0.85rem;
}

.axis-score-label {
  padding-right: 0.85rem;
}

.is-member-mode .axis-header {
  padding-right: 312px;
}

.is-member-mode .chart-canvas {
  --member-controls-w: 312px;
}

.is-member-mode .leaderboard-list {
  gap: 0.56rem;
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
  width: 2px;
  border-left: 2px dashed rgba(164, 92, 255, 0.22);
}

.gridline[data-index='2'] {
  border-left-color: rgba(0, 229, 255, 0.35);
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
  0% { transform: translateX(-140%) skewX(-22deg); }
  42%, 100% { transform: translateX(360%) skewX(-22deg); }
}

@keyframes score-pulse {
  0% { box-shadow: 0 0 0 0 rgba(255, 61, 240, 0.75), var(--pixel-shadow); }
  45% { box-shadow: 0 0 0 3px var(--accent-cyan), 0 0 28px rgba(0, 229, 255, 0.55); }
  100% { box-shadow: 0 0 0 0 rgba(255, 61, 240, 0), var(--pixel-shadow); }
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
  padding: 0.42rem 1.1rem 0.42rem 0.62rem;
  border-radius: var(--radius-sm);
  border: 2px solid rgba(164, 92, 255, 0.65);
  background: linear-gradient(90deg, #1b093b 0%, #34116e 58%, #5e1cb5 100%);
  box-shadow: var(--pixel-shadow);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.bar-tip-flare {
  display: none;
}

.team-row.is-overtaking {
  position: relative;
  z-index: 4;
}

.rank-move-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 0.78rem;
  line-height: 1;
  font-weight: 700;
  flex-shrink: 0;
}

.rank-move-tag.is-up {
  color: #4ade80;
  text-shadow: 0 0 8px rgba(74, 222, 128, 0.8);
}

.rank-move-tag.is-down {
  color: #fb923c;
}

.leaderboard-list[data-racing='true'] .capsule-bar,
.leaderboard-list[data-racing='true'] .capsule-bar::before {
  transition: background 0.35s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.leaderboard-list[data-racing='true'] .team-row {
  animation: none;
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated,
.main-content.public-board .leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated {
  border-color: #fff3a6;
  background: linear-gradient(90deg, #b45309 0%, #eab308 42%, #fde047 100%);
  box-shadow:
    0 0 24px rgba(255, 212, 38, 0.72),
    inset 0 2px 0 rgba(255, 255, 255, 0.45),
    inset 0 -3px 0 rgba(120, 53, 15, 0.45);
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated .team-name-text,
.main-content.public-board .leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated .team-name-text {
  color: #1a0838;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
}

.leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated .bar-score,
.main-content.public-board .leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated .bar-score {
  color: #1a0838;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
}

@media (prefers-reduced-motion: no-preference) {
  .team-row {
    animation: row-cascade-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
    animation-delay: calc(var(--row-index, 0) * 50ms);
  }

  .capsule-bar {
    transition:
      width 1.05s cubic-bezier(0.22, 1, 0.36, 1),
      translate 0.2s ease,
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }

  .team-row:hover .capsule-bar {
    translate: 4px 0;
    border-color: var(--accent-cyan);
  }

  .capsule-bar[data-medal='1']:not(.is-score-updated)::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: 34%;
    background: linear-gradient(90deg, transparent 0%, rgba(255, 226, 110, 0.16) 50%, transparent 100%);
    pointer-events: none;
    animation: leader-sheen 5s ease-in-out infinite;
  }

  .capsule-bar.is-rank-climbed {
    animation: score-pulse 1.5s ease-out;
  }
}

.capsule-bar[data-medal='1'] {
  border-color: var(--accent-gold);
  background: linear-gradient(90deg, #3c2706 0%, #582078 48%, #9327c7 100%);
  box-shadow: 4px 4px 0 #080114, 0 0 20px rgba(255, 212, 38, 0.22);
}

.capsule-bar[data-medal='2'] {
  border-color: var(--silver);
  background: linear-gradient(90deg, #242645 0%, #3d1d75 50%, #6f2cc7 100%);
}

.capsule-bar[data-medal='3'] {
  border-color: var(--bronze);
  background: linear-gradient(90deg, #3b1e16 0%, #441c6b 50%, #6d28b5 100%);
}

.team-row:nth-child(4n) .capsule-bar:not([data-medal]) {
  border-color: rgba(0, 229, 255, 0.72);
  background: linear-gradient(90deg, #102a48 0%, #26327a 54%, #5640ad 100%);
}

.team-row:nth-child(4n + 1) .capsule-bar:not([data-medal]) {
  border-color: rgba(255, 102, 196, 0.78);
  background: linear-gradient(90deg, #351144 0%, #5d1d79 54%, #812b9e 100%);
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
  border-radius: var(--radius-sm);
  font-family: var(--font-pixel);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
  background: rgba(12, 3, 28, 0.85);
  border: 2px solid rgba(182, 136, 255, 0.45);
}

.rank-badge.medal-1 {
  background: #ffd426;
  color: #17082e;
  border-color: #fff8e7;
}

.rank-badge.medal-2 {
  background: #e2e8f0;
  color: #17082e;
  border-color: #ffffff;
}

.rank-badge.medal-3 {
  background: #fb923c;
  color: #17082e;
  border-color: #ffedd5;
}

.rank-badge svg {
  width: 20px;
  height: 20px;
}

.team-name-text {
  font-family: var(--font-display);
  font-size: clamp(0.76rem, 1vw, 0.9rem);
  font-weight: 700;
  letter-spacing: 0.025em;
  color: #fff8e7;
  text-transform: uppercase;
  text-shadow: 2px 2px 0 rgba(12, 2, 31, 0.7);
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
  font-family: var(--font-pixel);
  font-size: clamp(0.85rem, 1.4vw, 1.08rem);
  font-variant-numeric: tabular-nums;
  color: var(--accent-cyan);
  text-shadow: 2px 2px 0 #0c021d;
  line-height: 1;
}

.capsule-bar[data-medal='1'] .bar-score {
  color: var(--accent-gold);
}

/* ── Admin Inline Controls ─────────────────────────────────────────────── */

.member-row-controls {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.36rem;
  padding: 0.32rem;
  border: 1px solid rgba(0, 229, 255, 0.2);
  background: rgba(12, 2, 31, 0.66);
}

.nudge-btn {
  min-width: 34px;
  min-height: 36px;
  padding: 0 0.42rem;
  border-radius: var(--radius-sm);
  border: 2px solid rgba(0, 229, 255, 0.45);
  background: #1d0940;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  box-shadow: 2px 2px 0 #080114;
}

.nudge-btn:hover:not(:disabled) {
  background: #3a1478;
  border-color: var(--accent-gold);
}

.inline-score-input {
  width: 74px;
  min-height: 36px;
  padding: 0.3rem 0.45rem;
  border-radius: var(--radius-sm);
  border: 2px solid var(--accent-magenta);
  background: #0d031f;
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.icon-edit-btn {
  min-width: 36px;
  min-height: 36px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  border: 2px solid rgba(182, 136, 255, 0.5);
  background: #1d0940;
  color: var(--accent-gold);
  box-shadow: 2px 2px 0 #080114;
}

.icon-edit-btn:hover:not(:disabled) {
  background: #3a1478;
  border-color: var(--accent-cyan);
}

.draft-delta-tag {
  padding: 0.14rem 0.42rem;
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  background: var(--cream-bg);
  border: 2px solid var(--accent-amber);
  color: var(--cream-ink);
}

/* ── Top 3 Spotlight ───────────────────────────────────────────────────── */

.top3-spotlight {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: clamp(1rem, 2.5vw, 2rem) 0.5rem;
  min-height: 410px;
  opacity: 1;
  transition: display, opacity 0.38s ease-out, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  transition-behavior: allow-discrete;
}

@starting-style {
  .top3-spotlight { opacity: 0; transform: scale(0.96); }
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
  gap: 0.55rem;
}

.spotlight-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.32rem 0.9rem;
  background: var(--cream-bg);
  border: 2px solid var(--accent-amber);
  color: var(--cream-ink);
  box-shadow: 3px 3px 0 #080114;
  font-family: var(--font-display);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.spotlight-title {
  margin: 0;
  font-family: var(--font-pixel);
  font-size: clamp(1.35rem, 3vw, 2.2rem);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--accent-gold);
  text-shadow: 4px 4px 0 #310b6b, 0 0 22px rgba(255, 212, 38, 0.45);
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
  border-radius: var(--radius-md);
  border: 3px solid var(--accent-magenta);
  background: linear-gradient(175deg, #2d0d5e 0%, #14042e 100%);
  padding: 1.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
  box-shadow: var(--pixel-shadow-lg);
}

.podium-card[data-place='1'] {
  order: 2;
  min-height: 256px;
  justify-content: center;
  border-color: var(--accent-gold);
  box-shadow: 0 0 26px rgba(255, 212, 38, 0.25), var(--pixel-shadow-lg);
}

.podium-card[data-place='2'] {
  order: 1;
  min-height: 214px;
  justify-content: center;
  border-color: var(--silver);
}

.podium-card[data-place='3'] {
  order: 3;
  min-height: 194px;
  justify-content: center;
  border-color: var(--bronze);
}

@keyframes podium-rise {
  from { opacity: 0; transform: translateY(22px) scale(0.92); }
}

@media (prefers-reduced-motion: no-preference) {
  .top3-spotlight:not([hidden]) .podium-card[data-place='3'] {
    animation: podium-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) 80ms backwards;
  }
  .top3-spotlight:not([hidden]) .podium-card[data-place='2'] {
    animation: podium-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) 160ms backwards;
  }
  .top3-spotlight:not([hidden]) .podium-card[data-place='1'] {
    animation: podium-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) 240ms backwards;
  }
}

.podium-medal {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #120624;
  box-shadow: 3px 3px 0 #080114;
}

.podium-card[data-place='1'] .podium-medal {
  width: 64px;
  height: 64px;
  background: #ffd426;
  color: #17082e;
}

.podium-card[data-place='2'] .podium-medal {
  background: #e2e8f0;
  color: #17082e;
}

.podium-card[data-place='3'] .podium-medal {
  background: #fb923c;
  color: #17082e;
}

.podium-medal svg {
  width: 30px;
  height: 30px;
}

.podium-rank-label {
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-cyan);
}

.podium-team-name {
  margin: 0;
  font-size: clamp(1.1rem, 1.8vw, 1.38rem);
  font-weight: 700;
  color: #ffffff;
  word-break: break-word;
}

.podium-score {
  font-family: var(--font-pixel);
  font-size: clamp(1.15rem, 2.2vw, 1.65rem);
  font-variant-numeric: tabular-nums;
  color: var(--accent-cyan);
  line-height: 1.2;
}

.podium-card[data-place='1'] .podium-score {
  color: var(--accent-gold);
}

/* ── Game Spotlight Banner ─────────────────────────────────────────────── */

.game-spotlight {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 1.15rem;
  min-height: 410px;
  padding: clamp(1.5rem, 4vw, 3rem) 1rem;
  opacity: 1;
  transition: display, opacity 0.35s ease-out, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  transition-behavior: allow-discrete;
}

@starting-style {
  .game-spotlight { opacity: 0; transform: scale(0.92); }
}

.game-spotlight[hidden] {
  display: none;
  opacity: 0;
}

.game-spotlight-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.38rem 1rem;
  background: var(--cream-bg);
  border: 3px solid var(--accent-amber);
  color: var(--cream-ink);
  box-shadow: 4px 4px 0 #080114;
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.game-spotlight-icon-box {
  width: 78px;
  height: 78px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #17082e;
  border: 3px solid var(--accent-cyan);
  box-shadow: 4px 4px 0 var(--accent-magenta), 7px 7px 0 #080114;
}

.game-spotlight-title {
  margin: 0;
  font-family: var(--font-pixel);
  font-size: clamp(1.8rem, 5vw, 3.4rem);
  letter-spacing: 0.04em;
  line-height: 1.2;
  text-transform: uppercase;
  color: var(--accent-gold);
  text-shadow: 5px 5px 0 #310b6b, 0 0 28px rgba(255, 61, 240, 0.55);
}

.game-spotlight-tagline {
  margin: 0;
  font-family: var(--font-display);
  font-size: 0.9rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent-cyan);
}

/* ── Admin Toolbar & Dock ──────────────────────────────────────────────── */

.game-manager-panel {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1rem 1.1rem;
  border: 2px solid rgba(164, 92, 255, 0.58);
  background: rgba(18, 5, 42, 0.94);
  box-shadow: var(--pixel-shadow);
}

.game-manager-heading-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.game-manager-heading-row h2 {
  margin: 0.12rem 0 0;
  font-family: var(--font-pixel);
  font-size: 0.88rem;
  font-weight: 400;
  text-transform: uppercase;
  color: var(--text-primary);
}

.section-kicker {
  font-family: var(--font-display);
  font-size: 0.62rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--accent-cyan);
}

.game-count-chip {
  padding: 0.3rem 0.55rem;
  border: 1px solid var(--accent-cyan);
  color: var(--accent-cyan);
  font-family: var(--font-display);
  font-size: 0.62rem;
  text-transform: uppercase;
}

.game-add-form {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  max-width: 620px;
}

.game-add-form .input-control {
  min-height: 40px;
  flex: 1;
  min-width: 0;
}

.game-select-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.game-chip-wrap {
  display: inline-flex;
  align-items: stretch;
  max-width: 100%;
}

.game-select-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.58rem;
  min-height: 40px;
  max-width: 100%;
  padding: 0.35rem 0.72rem;
  border: 2px solid rgba(164, 92, 255, 0.6);
  background: #170636;
  color: var(--text-secondary);
  text-align: left;
}

.game-delete-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 40px;
  padding: 0 0.45rem;
  border: 2px solid rgba(255, 77, 109, 0.55);
  border-left: 0;
  background: rgba(255, 77, 109, 0.14);
  color: #ff9fb0;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1;
}

.game-delete-btn:hover {
  background: rgba(255, 77, 109, 0.32);
  border-color: var(--danger);
  color: #ffffff;
}

.game-select-chip span {
  color: var(--accent-cyan);
  font-family: var(--font-pixel);
  font-size: 0.55rem;
  flex-shrink: 0;
}

.game-select-chip strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.76rem;
}

.game-select-chip[aria-pressed='true'] {
  border-color: var(--accent-gold);
  background: linear-gradient(100deg, #3c2706, #401063);
  color: #ffffff;
  box-shadow: 3px 3px 0 #080114;
}

.game-select-chip[aria-pressed='true'] span {
  color: var(--accent-gold);
}

.game-manager-empty {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.82rem;
}

.member-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  flex-wrap: wrap;
  padding: 0.85rem 1.1rem;
  border-radius: var(--radius-md);
  border: 2px solid var(--border-subtle);
  background: rgba(20, 6, 46, 0.92);
  box-shadow: var(--pixel-shadow);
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
  border-radius: var(--radius-md);
  border: 3px solid var(--accent-cyan);
  background: rgba(16, 4, 38, 0.96);
  box-shadow: 0 0 24px rgba(0, 229, 255, 0.18), var(--pixel-shadow-lg);
}

.dock-status {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.86rem;
  color: var(--text-secondary);
}

.dock-dot {
  width: 10px;
  height: 10px;
  background: var(--success);
  flex-shrink: 0;
}

.dock-dot[data-dirty='true'] {
  background: var(--accent-gold);
  box-shadow: 0 0 10px rgba(255, 212, 38, 0.85);
}

.dock-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.duration-group {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-subtle);
  background: #100326;
}

.duration-btn {
  min-width: 34px;
  min-height: 28px;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
}

.duration-btn[aria-pressed='true'] {
  background: var(--accent-magenta);
  color: #ffffff;
}

/* ── Footer ────────────────────────────────────────────────────────────── */

.arcade-footer {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 0.45rem 1rem 0.7rem;
  text-align: center;
  font-family: var(--font-display);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.arcade-footer strong {
  color: var(--accent-gold);
}

/* ── Dialogs & Forms ───────────────────────────────────────────────────── */

dialog {
  margin: auto;
  width: min(460px, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  overflow-y: auto;
  padding: 0;
  border: 3px solid var(--accent-cyan);
  border-radius: var(--radius-md);
  background: linear-gradient(165deg, #24094c 0%, #110326 100%);
  color: var(--text-primary);
  box-shadow: var(--pixel-shadow-lg);
  opacity: 0;
  transition-property: opacity, transform, display, overlay;
  transition-duration: 0.22s;
  transition-timing-function: ease-out;
  transition-behavior: allow-discrete;
}

dialog:modal {
  overscroll-behavior: contain;
}

:is(dialog[open]):where(:not([data-closing])) {
  opacity: 1;
}

@starting-style {
  :is(dialog[open]):where(:not([data-closing])) {
    opacity: 0;
  }
}

dialog::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background-color: rgba(6, 1, 18, 0.76);
  backdrop-filter: blur(4px);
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
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--accent-gold);
  line-height: 1.15;
}

.dialog-sub {
  margin: 0.2rem 0 0;
  font-size: 0.84rem;
  color: var(--text-muted);
}

.dialog-close-btn {
  min-width: 34px;
  min-height: 34px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-subtle);
  background: #1a0638;
  color: var(--text-secondary);
  font-size: 1.2rem;
  line-height: 1;
}

.dialog-close-btn:hover {
  border-color: var(--accent-cyan);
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
  min-height: 44px;
  padding: 0.6rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 2px solid rgba(164, 92, 255, 0.55);
  background: #0c021f;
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
  min-height: 30px;
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-sm);
  border: 2px solid rgba(0, 229, 255, 0.4);
  background: #230c4d;
  color: var(--accent-cyan);
  font-size: 0.72rem;
  font-weight: 700;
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
  border: 2px solid var(--danger);
  background: var(--danger-bg);
  color: #ffc2cd;
  font-size: 0.84rem;
}

.form-status {
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 2px solid var(--success);
  background: rgba(74, 222, 128, 0.12);
  color: #bbf7d0;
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
  color: var(--accent-cyan);
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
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

/* ── Toasts ────────────────────────────────────────────────────────────── */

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
  border-radius: var(--radius-sm);
  border: 2px solid var(--accent-cyan);
  background: #170636;
  color: var(--text-primary);
  box-shadow: var(--pixel-shadow);
  font-size: 0.85rem;
}

.toast-item[popover]:not(:is(:popover-open, .\\:popover-open, .is-fallback-open)) {
  display: none;
}

.toast-item.toast-success { border-color: var(--success); }
.toast-item.toast-error { border-color: var(--danger); }

.toast-close {
  min-width: 28px;
  min-height: 28px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1;
}

.empty-state {
  padding: 2.5rem 1rem;
  text-align: center;
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 0.9rem;
}

/* ── Responsive ────────────────────────────────────────────────────────── */

@media (max-width: 960px) {
  .top-bar { grid-template-columns: minmax(0, 1fr) auto; }
  .event-title-wrap {
    grid-column: 1;
    justify-self: start;
    align-items: flex-start;
    text-align: left;
  }
  .event-title-art-heading { width: clamp(240px, 34vw, 340px); }
  .header-actions { grid-column: 2; }

  .is-member-mode .axis-header,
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

@media (max-width: 680px) {
  :root { --axis-origin: 100%; }

  .top-bar {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 0.45rem;
    padding-inline: 0.9rem;
  }

  .header-actions { justify-self: center; }

  .event-title-wrap {
    grid-column: 1;
    justify-self: center;
    align-items: center;
    text-align: center;
  }

  .event-title-art-heading { width: min(72vw, 320px); }

  .header-actions { grid-column: 1; }

  .board-hero-bar {
    justify-content: center;
    gap: 0.7rem;
  }

  .leaderboard-search-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0.35rem;
  }

  .leaderboard-search {
    width: 100%;
  }

  .leaderboard-search-count {
    align-self: flex-end;
  }

  .leaderboard-pagination {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }

  .leaderboard-pagination-range {
    text-align: center;
  }

  .leaderboard-pagination-controls {
    justify-content: space-between;
  }

  .leaderboard-page-btn {
    flex: 1;
  }

  .arcade-wheel-art { display: none; }

  .pixel-mascot-pair {
    padding: 0 0.2rem;
    bottom: calc(env(safe-area-inset-bottom) + 1.25rem);
  }

  .pixel-mascot {
    height: clamp(88px, 20vh, 142px);
    max-width: clamp(62px, 18vw, 104px);
    opacity: 0.48;
  }

  .game-add-form {
    flex-direction: column;
    align-items: stretch;
    max-width: none;
  }

  .game-select-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
  }

  .game-select-chip { width: 100%; }

  .is-member-mode .member-row-controls {
    gap: 0.3rem;
    justify-content: center;
  }

  .is-member-mode .member-row-controls .nudge-btn {
    min-width: 38px;
    padding-inline: 0.32rem;
  }

  .inline-score-input { width: 68px; }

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
    background: linear-gradient(90deg, rgba(0, 229, 255, 0.14), rgba(255, 61, 240, 0.28));
    pointer-events: none;
  }

  .capsule-bar > * {
    position: relative;
    z-index: 1;
  }

  .podium-grid { grid-template-columns: 1fr; }

  .podium-card[data-place='1'],
  .podium-card[data-place='2'],
  .podium-card[data-place='3'] {
    order: initial;
    min-height: auto;
  }
}

@media (min-width: 681px) and (max-height: 760px) {
  .top-bar { padding: 0.62rem 1rem 0.68rem; }
  .event-title-art-heading { width: clamp(190px, 18vw, 250px); }
  .event-title-art { filter: drop-shadow(0 4px 0 rgba(8, 1, 20, 0.45)); }
  .header-actions .btn-pill { min-height: 34px; padding: 0.32rem 0.65rem; font-size: 0.68rem; }

  .main-content { padding: 0.2rem 1rem 0.25rem; gap: 0.4rem; }
  .game-badge-card { gap: 0.45rem; padding: 0.25rem 0.55rem; border-width: 2px; }
  .game-badge-icon { width: 27px; height: 27px; }
  .game-badge-round { font-size: 0.56rem; }
  .board-heading-display { font-size: 0.88rem; }
  .motto-strip { gap: 0.3rem; padding: 0.25rem 0.48rem; font-size: 0.56rem; }
  .motto-strip svg { width: 11px; height: 11px; }

  .arcade-wheel-art { width: 54px; top: -4rem; }
  .main-content:not(.is-member-mode) .board-panel { padding: 0.42rem 0.65rem 0.38rem; border-width: 2px; }
  .leaderboard-search-row { min-height: 32px; margin-bottom: 0.28rem; gap: 0.45rem; }
  .leaderboard-search { width: min(270px, 100%); min-height: 32px; padding-inline: 0.5rem; }
  .leaderboard-search input { min-height: 26px; font-size: 0.74rem; }
  .leaderboard-search svg { width: 15px; height: 15px; }
  .leaderboard-search-count { font-size: 0.55rem; }
  .main-content:not(.is-member-mode) .axis-header { padding-bottom: 0.2rem; margin-bottom: 0.28rem; font-size: 0.56rem; }
  .main-content:not(.is-member-mode) .leaderboard-list { gap: 0.18rem; }
  .main-content:not(.is-member-mode) .capsule-bar { min-height: 30px; padding: 0.15rem 0.55rem 0.15rem 0.4rem; }
  .main-content:not(.is-member-mode) .bar-identity { gap: 0.42rem; }
  .main-content:not(.is-member-mode) .rank-badge { width: 25px; height: 25px; font-size: 0.62rem; }
  .main-content:not(.is-member-mode) .rank-badge svg { width: 15px; height: 15px; }
  .main-content:not(.is-member-mode) .team-name-text { font-size: 0.68rem; }
  .main-content:not(.is-member-mode) .bar-score { font-size: 0.78rem; }
  .leaderboard-pagination { margin-top: 0.35rem; padding: 0.3rem 0.1rem 0; font-size: 0.68rem; }
  .leaderboard-pagination-controls { gap: 0.45rem; }
  .leaderboard-page-btn { min-height: 29px; padding: 0.25rem 0.6rem; font-size: 0.58rem; }
  .leaderboard-page-count { min-width: 72px; font-size: 0.56rem; }
  .arcade-footer { padding: 0.16rem 0.75rem 0.24rem; font-size: 0.5rem; }
}

@media (max-width: 680px) and (max-height: 760px) {
  .top-bar { gap: 0.2rem; padding-top: 0.52rem; padding-bottom: 0.58rem; }
  .event-title-art-heading { width: min(56vw, 220px); }
  .header-actions .btn-pill { min-height: 32px; padding: 0.28rem 0.62rem; font-size: 0.64rem; }
  .main-content { padding: 0.15rem 0.55rem 0.2rem; gap: 0.28rem; }
  .game-badge-card { padding: 0.24rem 0.5rem; gap: 0.42rem; border-width: 2px; }
  .game-badge-icon { width: 26px; height: 26px; }
  .game-badge-round { font-size: 0.53rem; }
  .board-heading-display { font-size: 0.82rem; }
  .motto-strip { padding: 0.22rem 0.44rem; font-size: 0.53rem; }
  .main-content:not(.is-member-mode) .board-panel { padding: 0.32rem 0.42rem; border-width: 2px; }
  .leaderboard-search-row { min-height: 29px; margin-bottom: 0.2rem; gap: 0.25rem; }
  .leaderboard-search { min-height: 29px; padding-inline: 0.42rem; }
  .leaderboard-search input { min-height: 24px; font-size: 0.72rem; }
  .leaderboard-search-count { font-size: 0.52rem; }
  .main-content:not(.is-member-mode) .leaderboard-list { gap: 0.16rem; }
  .main-content:not(.is-member-mode) .capsule-bar { min-height: 29px; padding: 0.14rem 0.42rem 0.14rem 0.34rem; }
  .main-content:not(.is-member-mode) .rank-badge { width: 24px; height: 24px; }
  .main-content:not(.is-member-mode) .rank-badge svg { width: 14px; height: 14px; }
  .main-content:not(.is-member-mode) .team-name-text { font-size: 0.66rem; }
  .main-content:not(.is-member-mode) .bar-score { font-size: 0.74rem; }
  .leaderboard-pagination { margin-top: 0.22rem; padding-top: 0.22rem; gap: 0.45rem; }
  .leaderboard-page-btn { min-height: 27px; padding: 0.2rem 0.45rem; font-size: 0.56rem; }
  .leaderboard-page-count { min-width: 66px; font-size: 0.53rem; }
  .arcade-footer { padding: 0.12rem 0.45rem 0.18rem; font-size: 0.48rem; }
  .pixel-mascot-pair { bottom: calc(env(safe-area-inset-bottom) + 1.25rem); }
  .pixel-mascot { height: clamp(66px, 14vh, 96px); max-width: clamp(48px, 14vw, 78px); }
}

/* ── Public Leaderboard: Neon Arcade Frame ─────────────────────────────── */

.main-content.public-board {
  width: min(1320px, 100%);
  gap: 0;
}

.badge-frame,
.badge-ring,
.public-board .game-badge-card,
.board-frame-edge,
.board-frame-fill {
  clip-path: polygon(
    var(--cut) 0,
    calc(100% - var(--cut-s)) 0,
    100% var(--cut-s),
    100% calc(100% - var(--cut)),
    calc(100% - var(--cut)) 100%,
    var(--cut-s) 100%,
    0 calc(100% - var(--cut-s)),
    0 var(--cut)
  );
}

.public-board .board-hero-bar {
  position: relative;
  z-index: 4;
  align-items: flex-end;
  flex-wrap: nowrap;
  margin-top: clamp(2.2rem, 5vh, 3.4rem);
  margin-bottom: -16px;
  padding-inline: clamp(0.6rem, 2.2vw, 2rem) clamp(0.4rem, 1.2vw, 1rem);
}

.game-badge-wrap {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  filter: drop-shadow(0 0 10px rgba(176, 92, 255, 0.6)) drop-shadow(0 6px 0 rgba(8, 1, 20, 0.55));
}

.badge-frame {
  --cut: 18px;
  --cut-s: 10px;
  padding: 3px;
  background: linear-gradient(120deg, #e3a6ff 0%, #9b5cff 45%, #4f8dff 100%);
}

.badge-ring {
  --cut: 16px;
  --cut-s: 9px;
  padding: 3px;
  background: #1d0a45;
}

.public-board .game-badge-card {
  --cut: 14px;
  --cut-s: 8px;
  gap: 0.85rem;
  padding: 0.55rem 1.7rem 0.55rem 0.7rem;
  border: 0;
  color: #1a0838;
  background: linear-gradient(180deg, #f6eeff 0%, #dfcbff 55%, #c7a9ff 100%);
  box-shadow: inset 0 3px 0 rgba(255, 255, 255, 0.75), inset 0 -4px 0 rgba(90, 40, 170, 0.28);
}

.public-board .game-badge-icon {
  width: 48px;
  height: 48px;
  background: #1a0838;
  border: 2px solid #2d1460;
  box-shadow: inset 0 0 0 2px #4b2a8a, 2px 2px 0 rgba(26, 8, 56, 0.35);
}

.public-board .game-badge-text {
  gap: 0.3rem;
}

.public-board .game-badge-round {
  font-size: clamp(0.66rem, 0.85vw, 0.8rem);
  letter-spacing: 0.16em;
  color: #2a1257;
}

.public-board .board-heading-display {
  font-size: clamp(1.15rem, 2.2vw, 1.85rem);
  line-height: 1.05;
  color: #170733;
  text-shadow: 2px 2px 0 rgba(255, 255, 255, 0.55);
}

.game-badge-crown {
  position: absolute;
  top: -30px;
  left: -16px;
  z-index: 2;
  width: 52px;
  height: auto;
  transform: rotate(-16deg);
  transform-origin: 60% 90%;
  filter: drop-shadow(2px 3px 0 rgba(8, 1, 20, 0.65)) drop-shadow(0 0 8px rgba(255, 212, 38, 0.5));
}

.public-board .motto-strip {
  position: relative;
  gap: 0.75rem;
  margin-bottom: 30px;
  padding: 0.72rem 1.35rem;
  border: 2px solid #38d6ff;
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(16, 10, 56, 0.97), rgba(8, 4, 32, 0.97));
  box-shadow:
    0 0 0 2px rgba(40, 80, 210, 0.6),
    0 0 18px rgba(0, 229, 255, 0.45),
    inset 0 0 14px rgba(0, 229, 255, 0.18),
    4px 5px 0 #080114;
  font-size: clamp(0.7rem, 0.95vw, 0.9rem);
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #e4faff;
  text-shadow: 0 0 8px rgba(0, 229, 255, 0.75);
  white-space: nowrap;
}

.public-board .motto-strip::after {
  content: '';
  position: absolute;
  top: -9px;
  right: -9px;
  width: 14px;
  height: 14px;
  background: #9af0ff;
  filter: drop-shadow(0 0 6px #00e5ff);
  clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
}

/* Panel frame (layered so chamfered corners can still glow) */

.main-content.public-board .board-panel {
  overflow: visible;
  padding: clamp(1.2rem, 2.2vw, 1.75rem) clamp(1.2rem, 2.8vw, 2.4rem) clamp(1.4rem, 2.4vw, 2rem);
  border: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
}

.board-frame {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  filter: drop-shadow(0 0 12px rgba(160, 80, 255, 0.6)) drop-shadow(0 0 30px rgba(63, 140, 255, 0.22));
}

.board-frame-edge {
  --cut: 30px;
  --cut-s: 12px;
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, #b54dff 0%, #7b55ff 32%, #4a7dff 60%, #a24dff 100%);
}

.board-frame-fill {
  --cut: 29px;
  --cut-s: 11px;
  position: absolute;
  inset: 3px;
  background:
    radial-gradient(ellipse at 50% -10%, rgba(140, 70, 255, 0.22), transparent 60%),
    linear-gradient(180deg, #170838 0%, #0f0428 60%, #0b0320 100%);
  box-shadow:
    inset 0 0 0 6px #0d0326,
    inset 0 0 0 8px rgba(120, 90, 255, 0.32),
    inset 0 0 48px rgba(110, 60, 255, 0.22);
}

.board-frame-stripes {
  position: absolute;
  height: 12px;
  background: repeating-linear-gradient(-60deg, #8a62ff 0 6px, transparent 6px 13px);
  opacity: 0.9;
}

.board-frame-stripes.is-tl {
  top: 16px;
  left: 18px;
  width: 84px;
}

.board-frame-stripes.is-br {
  right: 40px;
  bottom: 12px;
  width: 118px;
}

.board-frame-tick {
  position: absolute;
  width: 26px;
  height: 4px;
  background: #a9f2ff;
  box-shadow: 0 0 10px #00e5ff;
}

.board-frame-tick.is-tl {
  top: 13px;
  left: -1px;
  transform: rotate(-45deg);
}

.board-frame-tick.is-br {
  right: -1px;
  bottom: 13px;
  transform: rotate(-45deg);
}

/* Prize wheel perched on the panel's top edge */

.arcade-wheel-stage {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 5;
  width: clamp(104px, 8.2vw, 146px);
  transform: translate(-50%, calc(-100% + 14px));
  pointer-events: none;
}

.public-board .arcade-wheel-art {
  position: relative;
  top: auto;
  left: auto;
  z-index: 1;
  width: 100%;
  transform: none;
  opacity: 1;
  filter: drop-shadow(0 0 14px rgba(176, 92, 255, 0.55)) drop-shadow(4px 6px 0 rgba(8, 1, 20, 0.7));
}

.wheel-glow {
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 170%;
  height: 26px;
  transform: translateX(-50%);
  background: radial-gradient(ellipse at center, rgba(190, 110, 255, 0.55), transparent 70%);
}

.wheel-sparkle {
  position: absolute;
  z-index: 2;
  width: 16px;
  height: 16px;
  background: #ffe9a3;
  filter: drop-shadow(0 0 5px #ffd426);
  clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
}

.wheel-sparkle.s1 { left: -26%; top: 40%; width: 20px; height: 20px; }
.wheel-sparkle.s2 { left: -12%; top: 62%; width: 11px; height: 11px; }
.wheel-sparkle.s3 { right: -24%; top: 48%; width: 18px; height: 18px; }
.wheel-sparkle.s4 { right: -10%; top: 30%; width: 10px; height: 10px; background: #fff; }

/* Search + count */

.public-board .leaderboard-search-row {
  gap: 1.1rem;
  min-height: 52px;
  margin-bottom: 0.15rem;
}

.public-board .leaderboard-search {
  width: min(430px, 100%);
  min-height: 52px;
  padding: 0 1rem;
  gap: 0.8rem;
  border: 2px solid #3f7dff;
  border-radius: 8px;
  background: linear-gradient(180deg, rgba(10, 6, 40, 0.96), rgba(16, 8, 48, 0.96));
  box-shadow:
    0 0 0 1px rgba(63, 125, 255, 0.25),
    0 0 14px rgba(63, 125, 255, 0.35),
    inset 0 0 12px rgba(63, 125, 255, 0.12);
  color: #6fb1ff;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.public-board .leaderboard-search:focus-within {
  border-color: #8fd8ff;
  box-shadow: 0 0 0 3px rgba(0, 229, 255, 0.2), 0 0 22px rgba(0, 229, 255, 0.45);
}

.public-board .leaderboard-search svg {
  width: 24px;
  height: 24px;
  stroke-width: 2.4;
}

.public-board .leaderboard-search input {
  font-size: 1rem;
  font-weight: 500;
}

.public-board .leaderboard-search input::placeholder {
  color: #8c7fbf;
}

.public-board .leaderboard-search-count {
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-left: 1.1rem;
  border-left: 2px solid rgba(140, 110, 230, 0.45);
  color: #b9a8e8;
  font-size: 0.78rem;
  letter-spacing: 0.08em;
}

/* Column headings */

.main-content.public-board .axis-header {
  padding: 0 0.3rem 0.2rem;
  margin-bottom: 0.85rem;
  border-bottom: 0;
  font-size: clamp(0.82rem, 1.1vw, 1rem);
  letter-spacing: 0.08em;
  color: #ffd426;
  text-shadow: 2px 2px 0 #3a1a00;
}

.public-board .axis-rank-label,
.public-board .axis-score-label {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0;
}

.public-board .leaderboard-heading-icon {
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  filter: drop-shadow(2px 2px 0 #3a1a00);
}

.public-board .axis-score-label .leaderboard-heading-icon {
  width: 22px;
  height: 22px;
}

.public-board .chart-gridlines {
  display: none;
}

/* Rows: dark track + neon capsule */

.main-content.public-board .leaderboard-list {
  gap: 0.65rem;
}

.public-board .bar-track {
  align-items: stretch;
  min-height: 56px;
  border-radius: 10px;
  background: linear-gradient(90deg, rgba(28, 12, 66, 0.78), rgba(16, 6, 42, 0.78));
  box-shadow: inset 0 0 0 2px rgba(110, 80, 210, 0.35), inset 0 2px 10px rgba(0, 0, 0, 0.45);
}

.main-content.public-board .leaderboard-list .capsule-bar {
  min-height: 56px;
  padding: 0 1.3rem 0 1.05rem;
  border: 2px solid #4f8dff;
  border-radius: 10px;
  background: linear-gradient(90deg, #3a1690 0%, #5a22c4 45%, #7b30e6 100%);
  box-shadow:
    0 0 14px rgba(79, 141, 255, 0.45),
    inset 0 2px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(20, 4, 60, 0.35);
}

.public-board .bar-track:has(.leaderboard-track-rank) .capsule-bar {
  border-radius: 0 10px 10px 0;
}

.main-content.public-board .leaderboard-list .team-row:hover .capsule-bar {
  border-color: #8fd8ff;
  box-shadow:
    0 0 20px rgba(0, 229, 255, 0.5),
    inset 0 2px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(20, 4, 60, 0.35);
}

.main-content.public-board .leaderboard-list[data-racing='true'] .capsule-bar.is-score-updated {
  border-color: #fff3a6;
  background: linear-gradient(90deg, #b45309 0%, #eab308 42%, #fde047 100%);
  box-shadow:
    0 0 24px rgba(255, 212, 38, 0.72),
    inset 0 2px 0 rgba(255, 255, 255, 0.45),
    inset 0 -3px 0 rgba(120, 53, 15, 0.45);
}

.main-content.public-board .bar-identity {
  align-self: stretch;
  gap: 1.1rem;
}

.main-content.public-board .rank-badge {
  align-self: stretch;
  flex: 0 0 56px;
  width: 56px;
  height: auto;
  border: 0;
  border-right: 2px solid #4f8dff;
  border-radius: 8px 0 0 8px;
  background: linear-gradient(180deg, #251052, #170838);
  color: #d9c8ff;
  font-size: 0.9rem;
  box-shadow: inset 0 0 0 3px rgba(130, 100, 240, 0.32);
}

.main-content.public-board .rank-badge.medal-1 {
  border-right-color: #ffd426;
  background: linear-gradient(180deg, #ffe45c 0%, #ffc21a 60%, #f0a400 100%);
  color: #1a0838;
  box-shadow: inset 0 0 0 3px #fff1a6, inset 0 0 0 5px #3a1a00, 0 0 16px rgba(255, 212, 38, 0.55);
}

.main-content.public-board .rank-badge.medal-2 {
  border-right-color: #e2e8f0;
  background: linear-gradient(180deg, #f6f8fc 0%, #c9d2df 60%, #9aa6b8 100%);
  color: #1a0838;
  box-shadow: inset 0 0 0 3px #ffffff, inset 0 0 0 5px #2a2f45, 0 0 14px rgba(226, 232, 240, 0.4);
}

.main-content.public-board .rank-badge.medal-3 {
  border-right-color: #fb923c;
  background: linear-gradient(180deg, #ffbe85 0%, #f08a3c 60%, #c2611f 100%);
  color: #1a0838;
  box-shadow: inset 0 0 0 3px #ffd9b8, inset 0 0 0 5px #3a1a00, 0 0 14px rgba(251, 146, 60, 0.45);
}

.main-content.public-board .rank-badge svg,
.main-content.public-board .rank-badge .rank-crown-sprite {
  width: 28px;
  height: 28px;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}

.main-content.public-board .team-name-text {
  font-size: clamp(0.9rem, 1.25vw, 1.15rem);
  letter-spacing: 0.06em;
  color: #ffffff;
  text-shadow: 2px 2px 0 rgba(12, 2, 31, 0.8);
}

.main-content.public-board .bar-score {
  font-size: clamp(1.05rem, 1.8vw, 1.55rem);
  color: #ffd426;
  text-shadow: 2px 2px 0 #b05a00, 4px 4px 0 rgba(12, 2, 31, 0.6);
}

@media (prefers-reduced-motion: no-preference) {
  .public-board .arcade-wheel-art {
    animation: wheel-bob 3.2s ease-in-out infinite alternate;
  }

  .wheel-sparkle {
    animation: sparkle-twinkle 1.9s ease-in-out infinite;
  }

  .wheel-sparkle.s2 { animation-delay: 0.5s; }
  .wheel-sparkle.s3 { animation-delay: 0.9s; }
  .wheel-sparkle.s4 { animation-delay: 1.3s; }

  .game-badge-crown {
    animation: crown-tilt 2.8s ease-in-out infinite alternate;
  }
}

@keyframes wheel-bob {
  from { translate: 0 0; }
  to { translate: 0 -5px; }
}

@keyframes sparkle-twinkle {
  0%, 100% { opacity: 0.35; scale: 0.7; }
  50% { opacity: 1; scale: 1.1; }
}

@keyframes crown-tilt {
  from { rotate: 0deg; }
  to { rotate: 5deg; }
}

@media (min-width: 681px) and (max-height: 760px) {
  .public-board .board-hero-bar { margin-top: 1.7rem; margin-bottom: -12px; }
  .public-board .game-badge-card { gap: 0.6rem; padding: 0.32rem 1.2rem 0.32rem 0.5rem; }
  .public-board .game-badge-icon { width: 36px; height: 36px; }
  .public-board .game-badge-round { font-size: 0.6rem; }
  .public-board .board-heading-display { font-size: 1.05rem; }
  .game-badge-crown { width: 40px; top: -23px; left: -12px; }
  .public-board .motto-strip { margin-bottom: 20px; padding: 0.45rem 0.95rem; font-size: 0.64rem; }
  .public-board .motto-strip svg { width: 14px; height: 14px; }
  .arcade-wheel-stage { width: 92px; }
  .main-content.public-board .board-panel { padding: 0.85rem 1.3rem 1.05rem; }
  .public-board .leaderboard-search-row { min-height: 40px; }
  .public-board .leaderboard-search { min-height: 40px; width: min(340px, 100%); }
  .public-board .leaderboard-search input { font-size: 0.85rem; }
  .public-board .leaderboard-search svg { width: 19px; height: 19px; }
  .public-board .leaderboard-search-count { font-size: 0.64rem; }
  .main-content.public-board .axis-header { margin-bottom: 0.45rem; font-size: 0.74rem; }
  .public-board .leaderboard-heading-icon { width: 22px; height: 22px; }
  .public-board .axis-score-label .leaderboard-heading-icon { width: 17px; height: 17px; }
  .main-content.public-board .leaderboard-list { gap: 0.32rem; }
  .public-board .bar-track,
  .main-content.public-board .leaderboard-list .capsule-bar { min-height: 38px; }
  .main-content.public-board .rank-badge { flex: 0 0 42px; width: 42px; font-size: 0.7rem; }
  .main-content.public-board .rank-badge svg,
  .main-content.public-board .rank-badge .rank-crown-sprite { width: 20px; height: 20px; }
  .main-content.public-board .team-name-text { font-size: 0.8rem; }
  .main-content.public-board .bar-score { font-size: 1rem; }
}

@media (max-width: 680px) {
  .public-board .board-hero-bar {
    flex-wrap: wrap;
    align-items: center;
    margin-top: 1.4rem;
    margin-bottom: 0.9rem;
    padding-inline: 0;
  }

  .public-board .motto-strip { margin-bottom: 0; font-size: 0.62rem; padding: 0.5rem 0.8rem; }
  .arcade-wheel-stage { display: none; }
  .board-frame-stripes { display: none; }
  .main-content.public-board .board-panel { padding: 1rem 0.85rem 1.1rem; }

  .public-board .leaderboard-search-count {
    align-self: flex-end;
    padding-left: 0;
    border-left: 0;
  }

  .main-content.public-board .leaderboard-list .capsule-bar {
    background: linear-gradient(90deg, rgba(40, 16, 100, 0.55), rgba(30, 10, 70, 0.55));
  }

  .main-content.public-board .capsule-bar::before {
    background: linear-gradient(90deg, #3a1690, #7b30e6);
  }

  .main-content.public-board .rank-badge { flex: 0 0 46px; width: 46px; }
  .main-content.public-board .rank-badge svg,
  .main-content.public-board .rank-badge .rank-crown-sprite { width: 22px; height: 22px; }
}
`;

export function AppStyles() {
  return <style>{APP_CSS}</style>;
}
