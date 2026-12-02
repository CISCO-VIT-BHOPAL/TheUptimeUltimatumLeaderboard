import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { MedalIcon } from './MedalIcon.jsx';
import { prefersReducedMotion } from '../utils/domHelpers.jsx';
import { computeNiceAxis } from '../utils/ranking.jsx';

export const LeaderboardChart = forwardRef(function LeaderboardChart(
  {
    rankedTeams,
    emptyMessage = 'No teams registered yet.',
    isRacing = false,
    axisMaxOverride = null,
    axisPaddingFactor = 1,
    renderControls = null,
    getMemberDelta = null,
    showHeaderIcons = false,
    ariaLabel = 'Team leaderboard',
  },
  ref
) {
  const rowRefs = useRef(new Map());
  const capturedTopsRef = useRef(new Map());
  const activeFlipAnimsRef = useRef(new Map());
  const prevOrderSigRef = useRef('');

  const capturePositions = () => {
    const map = new Map();
    for (const [id, el] of rowRefs.current.entries()) {
      if (el && el.isConnected) {
        map.set(id, el.getBoundingClientRect().top);
      }
    }
    capturedTopsRef.current = map;
  };

  useImperativeHandle(ref, () => ({
    capturePositions,
  }));

  const orderSig = rankedTeams.map((t) => t.id).join('|');

  useLayoutEffect(() => {
    const prevSig = prevOrderSigRef.current;
    prevOrderSigRef.current = orderSig;

    if (!prevSig || prevSig === orderSig || (!isRacing && prefersReducedMotion())) {
      capturedTopsRef.current.clear();
      return;
    }

    const oldTops = capturedTopsRef.current;
    if (oldTops.size === 0) return;

    for (const [id, el] of rowRefs.current.entries()) {
      if (!el || !el.isConnected) continue;
      const oldTop = oldTops.get(id);
      if (oldTop === undefined) continue;

      const prevAnim = activeFlipAnimsRef.current.get(id);
      if (prevAnim) {
        prevAnim.cancel();
        activeFlipAnimsRef.current.delete(id);
      }

      const newTop = el.getBoundingClientRect().top;
      const dy = oldTop - newTop;
      if (Math.abs(dy) > 1.5) {
        const anim = el.animate(
          [
            { transform: `translate3d(0, ${dy}px, 0)` },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        );
        activeFlipAnimsRef.current.set(id, anim);
        anim.onfinish = () => {
          if (activeFlipAnimsRef.current.get(id) === anim) {
            activeFlipAnimsRef.current.delete(id);
          }
        };
      }
    }

    capturedTopsRef.current.clear();
  }, [orderSig, isRacing]);

  const maxScore = Math.max(0, ...rankedTeams.map((t) => t.displayScore));
  const computedAxis = computeNiceAxis(maxScore);
  const axisMax = (axisMaxOverride || computedAxis.max) * Math.max(1, Number(axisPaddingFactor) || 1);
  const positions = [0, 25, 50, 75, 100];

  return (
    <div className={showHeaderIcons ? 'leaderboard-chart leaderboard-chart-public' : 'leaderboard-chart'}>
      <div className="axis-header" aria-hidden="true">
        <div className="axis-rank-label">
          {showHeaderIcons && (
            <img className="leaderboard-heading-icon" src="/arcade-ui/trophy-pixel.png" alt="" />
          )}
          <span>Rank &amp; Team</span>
        </div>
        <span className="axis-score-label">
          {showHeaderIcons && (
            <svg className="leaderboard-heading-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 13h4v8H3zm7-5h4v13h-4zm7-5h4v18h-4z" fill="currentColor" />
            </svg>
          )}
          <span>Score</span>
        </span>
      </div>

      <div className="chart-canvas">
        <div className="chart-gridlines" aria-hidden="true">
          {positions.map((pct, index) => (
            <div
              key={pct}
              className="gridline"
              data-index={String(index)}
              style={{ left: `${pct}%` }}
            />
          ))}
        </div>

        <ol
          className="leaderboard-list"
          data-racing={isRacing ? 'true' : 'false'}
          aria-label={ariaLabel}
        >
          {rankedTeams.length === 0 ? (
            <li className="empty-state">{emptyMessage}</li>
          ) : (
            rankedTeams.map((team, index) => {
              const barScore = typeof team.barScore === 'number' ? team.barScore : team.displayScore;
              const ratio = axisMax > 0 ? Math.min(1, Math.max(0, barScore / axisMax)) : 0;
              const numericRank = typeof team.rank === 'number' ? team.rank : index + 1;
              const hasMedal = team.displayScore > 0 && typeof team.rank === 'number' && team.rank <= 3;
              const climbed = Boolean(isRacing && team.climbed);
              const dropped = Boolean(isRacing && team.dropped);
              const scoreGrowing = Boolean(isRacing && team.scoreDelta !== 0);
              const delta = getMemberDelta ? getMemberDelta(team) : null;

              return (
                <li
                  key={team.id}
                  ref={(el) => {
                    if (el) rowRefs.current.set(team.id, el);
                    else rowRefs.current.delete(team.id);
                  }}
                  className={`team-row${climbed ? ' is-overtaking' : ''}`}
                  data-team-id={team.id}
                  style={{ '--row-index': String(index) }}
                >
                  <div className="bar-track">
                    {showHeaderIcons && (
                      <span
                        className={`rank-badge leaderboard-track-rank${numericRank === 1 ? ' medal-1' : hasMedal ? ` medal-${numericRank}` : ''}`}
                        aria-label={`Rank ${team.rank}`}
                      >
                        {showHeaderIcons ? (
                          numericRank === 1 ? (
                            <img className="rank-crown-sprite" src="/arcade-ui/rank-crown.png" alt="" />
                          ) : team.rank
                        ) : hasMedal ? <MedalIcon place={numericRank} /> : team.rank}
                      </span>
                    )}
                    <div
                      className={`capsule-bar${climbed ? ' is-rank-climbed' : ''}${dropped ? ' is-rank-dropped' : ''
                        }${scoreGrowing ? ' is-score-updated' : ''}`}
                      data-rank={String(team.rank)}
                      data-medal={hasMedal ? String(numericRank) : undefined}
                      style={{ '--score-ratio': String(ratio) }}
                    >
                      <span className="bar-tip-flare" aria-hidden="true" />

                      <div className="bar-identity">
                        {!showHeaderIcons && (
                          <span
                            className={`rank-badge${hasMedal ? ` medal-${numericRank}` : ''}`}
                            aria-label={`Rank ${team.rank}`}
                          >
                            {hasMedal ? <MedalIcon place={numericRank} /> : team.rank}
                          </span>
                        )}
                        {climbed ? (
                          <span className="rank-move-tag is-up" aria-label="Rank up">
                            ▲
                          </span>
                        ) : dropped ? (
                          <span className="rank-move-tag is-down" aria-label="Rank down">
                            ▼
                          </span>
                        ) : null}
                        <span className="team-name-text">{team.name}</span>
                      </div>

                      <div className="bar-score-wrap">
                        {typeof delta === 'number' && delta !== 0 && (
                          <span className="draft-delta-tag">
                            {delta > 0 ? `+${delta}` : delta}
                          </span>
                        )}
                        <span className="bar-score">
                          {Number(team.displayScore).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {renderControls ? renderControls(team) : null}
                </li>
              );
            })
          )}
        </ol>
      </div>
    </div>
  );
});
