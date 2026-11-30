import { useEffect, useId, useRef } from 'react';
import { formatGameCode, getGameMeta } from '../data/constants.jsx';
import { MedalIcon } from './MedalIcon.jsx';
import { GameIcon } from './PixelIcons.jsx';

export function Top3Spotlight({ open, top3Teams, gameNumber, games = [], durationSec = 4, onDone }) {
  const headingId = useId();
  const totalMs = Math.max(3000, Math.min(5000, Number(durationSec || 4) * 1000));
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
      id="top3-spotlight"
      className="top3-spotlight"
      hidden={!open}
      aria-labelledby={headingId}
    >
      <div className="spotlight-header">
        <span className="spotlight-kicker">
          <GameIcon gameNumber={game.number} size={18} />
          <span>
            Game {gameCode}: {game.name} &bull; Top 3
          </span>
        </span>
        <h2 id={headingId} className="spotlight-title">
          Top 3 Leaders
        </h2>
      </div>

      <ol className="podium-grid" aria-label="Top 3 teams">
        {top3Teams.map((team, idx) => {
          const place = idx + 1;
          return (
            <li key={team.id} className="podium-card" data-place={String(place)}>
              <span className="podium-medal" aria-hidden="true">
                <MedalIcon place={place} />
              </span>
              <span className="podium-rank-label">Rank #{team.rank}</span>
              <h3 className="podium-team-name">{team.name}</h3>
              <div className="podium-score">{team.displayScore.toLocaleString()}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
