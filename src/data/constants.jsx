export const TOTAL_GAMES = 6;

export const INITIAL_TEAMS = [];

export function formatGameCode(num) {
  const n = Math.min(TOTAL_GAMES, Math.max(1, Number(num || 1)));
  return String(n).padStart(2, '0');
}

export function createInitialState() {
  return {
    version: 4,
    top3DurationSec: 4,
    released: {
      gameNumber: 1,
      teams: [],
      releasedAt: new Date().toISOString(),
    },
    draft: {
      gameNumber: 1,
      teams: [],
    },
    lastRelease: null,
    spotlightTrigger: null,
    gameBannerTrigger: null,
  };
}
