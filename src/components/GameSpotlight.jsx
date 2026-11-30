import { useEffect, useId, useRef } from 'react';
import { formatGameCode, getGameMeta } from '../data/constants.jsx';
import { GameIcon } from './PixelIcons.jsx';

export function GameSpotlight({ open, gameNumber, games = [], durationSec = 5, onDone }) {
  const headingId = useId();
  const totalMs = Math.max(1000, Number(durationSec || 5) * 1000);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => {
      onDoneRef.current?.();
    }, totalMs);
    return () => clearTimeout(timer);
  }, [open, totalMs, gameNumber]);

  const gameCode = formatGameCode(gameNumber);
  const game = getGameMeta(gameNumber, games);

  return (
    <div
      id="game-spotlight"
      className="game-spotlight"
      hidden={!open}
      aria-labelledby={headingId}
    >
      <span className="game-spotlight-kicker">
        Round {gameCode} / {formatGameCode(games.length || gameNumber)}
      </span>
      <div className="game-spotlight-icon-box" aria-hidden="true">
        <GameIcon gameNumber={game.number} size={48} />
      </div>
      <h2 id={headingId} className="game-spotlight-title">
        {game.name}
      </h2>
      <p className="game-spotlight-tagline">{game.tagline}</p>
    </div>
  );
}
