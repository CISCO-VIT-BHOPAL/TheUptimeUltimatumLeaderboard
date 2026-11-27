import { useEffect, useId, useRef } from 'react';
import { TOTAL_GAMES, formatGameCode } from '../data/constants.jsx';

export function GameSpotlight({ open, gameNumber, durationSec = 3, onDone }) {
  const headingId = useId();
  const totalMs = Math.max(1000, Number(durationSec || 3) * 1000);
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

  return (
    <div
      id="game-spotlight"
      className="game-spotlight"
      hidden={!open}
      aria-labelledby={headingId}
    >
      <span className="game-spotlight-kicker">
        Round {gameCode} / {formatGameCode(TOTAL_GAMES)}
      </span>
      <h2 id={headingId} className="game-spotlight-title">
        Game {gameCode}
      </h2>
    </div>
  );
}
