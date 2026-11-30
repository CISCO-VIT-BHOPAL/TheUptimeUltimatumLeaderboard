export const INITIAL_TEAMS = [];

const GAME_ACCENTS = ['#ff4d6d', '#00e5ff', '#ffd426', '#5ce1e6', '#4ade80', '#ff66c4'];

export function formatGameCode(num) {
  return String(Math.max(1, Math.floor(Number(num) || 1))).padStart(2, '0');
}

export function createGame(number, name) {
  const gameNumber = Math.max(1, Math.floor(Number(number) || 1));
  return {
    number: gameNumber,
    code: formatGameCode(gameNumber),
    name: String(name || '').trim(),
    tagline: 'Outsmart. Outplay. Outlast.',
    accent: GAME_ACCENTS[(gameNumber - 1) % GAME_ACCENTS.length],
  };
}

export function normalizeGames(games) {
  if (!Array.isArray(games)) return [];
  return games
    .map((game, index) => createGame(index + 1, game?.name))
    .filter((game) => game.name);
}

export function getGameMeta(num, games = []) {
  const gameNumber = Math.max(1, Math.floor(Number(num) || 1));
  const game = Array.isArray(games) ? games[gameNumber - 1] : null;
  return game || createGame(gameNumber, `Game ${formatGameCode(gameNumber)}`);
}

export function createInitialState() {
  return {
    version: 5,
    games: [],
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
