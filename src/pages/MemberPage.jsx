import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TOTAL_GAMES, formatGameCode } from '../data/constants.jsx';
import { useLeaderboard } from '../context/LeaderboardContext.jsx';
import { AmbientBackdrop } from '../components/AmbientBackdrop.jsx';
import { SiteHeader } from '../components/SiteHeader.jsx';
import { LeaderboardChart } from '../components/LeaderboardChart.jsx';
import { GameSpotlight } from '../components/GameSpotlight.jsx';
import { Top3Spotlight } from '../components/Top3Spotlight.jsx';
import { TeamModal } from '../components/TeamModal.jsx';
import { ConfirmResetModal } from '../components/ConfirmResetModal.jsx';
import { LoginModal } from '../components/LoginModal.jsx';
import { computeRankedTeams, getTeamScore } from '../utils/ranking.jsx';
import { runViewTransition } from '../utils/domHelpers.jsx';
import { useReleaseRace } from '../utils/useReleaseRace.jsx';

function downloadLeaderboardCSV(teams, gameNumber) {
  const ranked = computeRankedTeams(teams);
  const rows = [['Rank', 'Team Name', 'Score']];
  for (const t of ranked) {
    rows.push([t.rank, `"${t.name.replace(/"/g, '""')}"`, t.displayScore]);
  }
  const csv = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leaderboard-game-${String(gameNumber).padStart(2, '0')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function MemberPage() {
  const navigate = useNavigate();
  const {
    state,
    authReady,
    isAuthenticated,
    authUser,
    passwordRecovery,
    login,
    logout,
    verifyAuth,
    updateDraft,
    setDraftTeamScore,
    releaseScores,
    discardDraft,
    triggerSpotlight,
    announceGame,
    resetDemo,
    showToast,
    announcePolite,
  } = useLeaderboard();

  const [teamModalState, setTeamModalState] = useState({ open: false, team: null });
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [gameBannerState, setGameBannerState] = useState({ open: false, gameNumber: 1, durationSec: 3 });
  const [spotlightState, setSpotlightState] = useState({ open: false, gameNumber: 1, durationSec: 4 });

  const chartRef = useRef(null);

  const { raceState, isRacing, startRace, stopRace } = useReleaseRace({
    onBeforeFrame: () => chartRef.current?.capturePositions(),
  });

  useEffect(() => {
    document.title = 'Admin Console | The Uptime Ultimatum';
    verifyAuth().finally(() => setAuthChecked(true));
  }, [verifyAuth]);

  const draftGameNumber = state.draft.gameNumber || 1;

  // Keep rows and bar lengths showing the RELEASED state while editing draft scores;
  // only animate to the new draft scores & ranks when Release Score is pressed
  const releasedRanked = useMemo(
    () => computeRankedTeams(state.released.teams),
    [state.released.teams]
  );

  const releasedMap = useMemo(
    () => new Map(releasedRanked.map((t) => [t.id, t])),
    [releasedRanked]
  );

  const draftMap = useMemo(
    () => new Map(state.draft.teams.map((t) => [t.id, t])),
    [state.draft.teams]
  );

  const adminOrderedTeams = useMemo(() => {
    const rows = [];
    const seen = new Set();

    for (const relTeam of releasedRanked) {
      const draftTeam = draftMap.get(relTeam.id);
      if (draftTeam) {
        seen.add(relTeam.id);
        rows.push({
          ...draftTeam,
          displayScore: relTeam.displayScore,
          rank: relTeam.rank,
        });
      }
    }

    let nextRank = rows.length + 1;
    for (const draftTeam of state.draft.teams) {
      if (!seen.has(draftTeam.id)) {
        rows.push({
          ...draftTeam,
          displayScore: 0,
          rank: nextRank,
        });
        nextRank += 1;
      }
    }

    return rows;
  }, [releasedRanked, draftMap, state.draft.teams]);

  const displayedTeams = raceState ? raceState.teams : adminOrderedTeams;

  const dirtyInfo = useMemo(() => {
    let changedTeams = 0;
    for (const dt of state.draft.teams) {
      const rt = releasedMap.get(dt.id);
      if (!rt || rt.name !== dt.name || getTeamScore(dt) !== getTeamScore(rt)) {
        changedTeams += 1;
      }
    }
    const deletedTeams = state.released.teams.filter(
      (rt) => !state.draft.teams.some((dt) => dt.id === rt.id)
    ).length;
    const gameChanged = Number(state.draft.gameNumber) !== Number(state.released.gameNumber);
    const totalChanges = changedTeams + deletedTeams;
    return {
      isDirty: totalChanges > 0 || gameChanged,
      totalChanges,
      gameChanged,
    };
  }, [state.draft.teams, state.draft.gameNumber, state.released.teams, state.released.gameNumber, releasedMap]);

  const handleSelectGameNumber = (nextVal) => {
    const nextGame = Math.min(TOTAL_GAMES, Math.max(1, Number(nextVal)));
    updateDraft({ gameNumber: nextGame });
  };

  const applyScoreChange = useCallback(
    (teamId, nextVal) => {
      stopRace();
      setDraftTeamScore(teamId, nextVal);
    },
    [stopRace, setDraftTeamScore]
  );

  const handleSaveTeam = async ({ id, name, score }) => {
    stopRace();
    setTeamModalState({ open: false, team: null });
    await updateDraft((prev) => {
      let nextTeams;
      if (id) {
        nextTeams = prev.draft.teams.map((t) => (t.id === id ? { ...t, name, score } : t));
      } else {
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 24);
        const newId = `team-${slug || 'entry'}-${Date.now().toString(36).slice(-4)}`;
        nextTeams = [...prev.draft.teams, { id: newId, name, score }];
      }
      return { teams: nextTeams };
    });
    showToast(id ? `Updated "${name}" in draft.` : `Added team "${name}" to draft.`, {
      type: 'success',
    });
  };

  const handleDeleteTeam = async (team) => {
    stopRace();
    setTeamModalState({ open: false, team: null });
    await updateDraft((prev) => ({
      teams: prev.draft.teams.filter((t) => t.id !== team.id),
    }));
    showToast(`Removed "${team.name}" from draft. Release Score to update public screen.`);
  };

  const handleReleaseScore = () => {
    setGameBannerState((prev) => ({ ...prev, open: false }));
    setSpotlightState((prev) => ({ ...prev, open: false }));
    setReleasing(true);
    try {
      const releasedState = releaseScores();

      // Called synchronously alongside releaseScores so React batches both
      // into one render and the race starts cleanly from previous standings.
      if (releasedState?.lastRelease) {
        startRace(releasedState.lastRelease, releasedState.released.teams, {
          durationMs: 4800,
          settleMs: 900,
        });
      }

      const code = formatGameCode(releasedState.released.gameNumber);
      const msg = `Game ${code} scores released! Public & Admin leaderboards animating.`;
      showToast(msg, { type: 'success', durationMs: 5500 });
      announcePolite(msg);
    } finally {
      setReleasing(false);
    }
  };

  const handleDiscardDraft = async () => {
    stopRace();
    await discardDraft();
    showToast('Draft edits discarded. Synced back to Public leaderboard.');
  };

  const handleReplayTop3 = async () => {
    if (state.released.teams.length === 0) {
      showToast('Add and release at least one team before showing Top 3.', { type: 'info' });
      return;
    }
    stopRace();
    await triggerSpotlight(draftGameNumber, state.top3DurationSec);
    runViewTransition(() => {
      setGameBannerState((prev) => ({ ...prev, open: false }));
      setSpotlightState({
        open: true,
        gameNumber: draftGameNumber,
        durationSec: state.top3DurationSec,
      });
    });
    showToast(`Showing Top 3 for ${state.top3DurationSec}s.`, {
      type: 'success',
    });
  };

  const handleShowGameBanner = async () => {
    stopRace();
    await announceGame(draftGameNumber, 3);
    runViewTransition(() => {
      setSpotlightState((prev) => ({ ...prev, open: false }));
      setGameBannerState({
        open: true,
        gameNumber: draftGameNumber,
        durationSec: 3,
      });
    });
    showToast(`Updated to Game ${formatGameCode(draftGameNumber)} and showing for 3s.`, {
      type: 'success',
    });
  };

  const handleConfirmReset = async () => {
    stopRace();
    setResetModalOpen(false);
    await resetDemo();
    showToast('Leaderboard cleared and reset to Game 01.', { type: 'success' });
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  const getMemberDelta = useCallback(
    (team) => {
      if (isRacing) return 0;
      const draftTeam = draftMap.get(team.id);
      const draftVal = draftTeam ? getTeamScore(draftTeam) : 0;
      const relTeam = releasedMap.get(team.id);
      const relVal = relTeam ? getTeamScore(relTeam) : 0;
      return draftVal - relVal;
    },
    [draftMap, releasedMap, isRacing]
  );

  const renderMemberRowControls = useCallback(
    (team) => {
      const draftTeam = draftMap.get(team.id);
      const draftScore = isRacing
        ? getTeamScore(team)
        : draftTeam
          ? getTeamScore(draftTeam)
          : getTeamScore(team);

      return (
        <div className="member-row-controls">
          <button
            type="button"
            className="nudge-btn"
            aria-label={`Subtract 10 from ${team.name} score`}
            disabled={isRacing}
            onClick={() => applyScoreChange(team.id, draftScore - 10)}
          >
            -10
          </button>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            className="inline-score-input"
            value={String(draftScore)}
            aria-label={`${team.name} score`}
            disabled={isRacing}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^0-9]/g, '');
              const num = cleaned === '' ? 0 : Number(cleaned);
              applyScoreChange(team.id, num);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                applyScoreChange(team.id, draftScore + 10);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                applyScoreChange(team.id, draftScore - 10);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
          />
          <button
            type="button"
            className="nudge-btn"
            aria-label={`Add 10 to ${team.name} score`}
            disabled={isRacing}
            onClick={() => applyScoreChange(team.id, draftScore + 10)}
          >
            +10
          </button>
          <button
            type="button"
            className="nudge-btn"
            aria-label={`Add 25 to ${team.name} score`}
            disabled={isRacing}
            onClick={() => applyScoreChange(team.id, draftScore + 25)}
          >
            +25
          </button>
          <button
            type="button"
            className="icon-edit-btn"
            aria-label={`Edit team ${team.name}`}
            disabled={isRacing}
            onClick={() => setTeamModalState({ open: true, team: draftTeam || team })}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      );
    },
    [draftMap, isRacing, applyScoreChange]
  );

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to admin leaderboard
      </a>

      <AmbientBackdrop idSuffix="member" />

      <div className="app-shell">
        <SiteHeader
          kicker={
            <>
              <strong>Admin Console</strong> &bull; Signed in as{' '}
              <span>{authUser || 'Admin'}</span>
            </>
          }
          actions={
            <>
              <Link to="/" className="btn-pill btn-sm">
                Public View
              </Link>
              <button
                type="button"
                className="btn-pill btn-danger-outline btn-sm"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </>
          }
        />

        <main id="main-content" className="main-content is-member-mode" tabIndex={-1} hidden={!isAuthenticated}>
          <div className="board-hero-bar">
            <div className="game-stepper-row">
              <h2 id="board-heading" className="board-heading-display">
                Game {formatGameCode(draftGameNumber)}
              </h2>
              <div className="game-stepper" role="group" aria-label="Change game number">
                <button
                  type="button"
                  className="nudge-btn"
                  aria-label="Previous game number"
                  disabled={draftGameNumber <= 1}
                  onClick={() => handleSelectGameNumber(draftGameNumber - 1)}
                >
                  &minus;
                </button>
                <button
                  type="button"
                  className="nudge-btn"
                  aria-label="Next game number"
                  disabled={draftGameNumber >= TOTAL_GAMES}
                  onClick={() => handleSelectGameNumber(draftGameNumber + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn-pill btn-sm"
                  onClick={handleShowGameBanner}
                >
                  Show Game {formatGameCode(draftGameNumber)} (3s)
                </button>
              </div>
            </div>
          </div>

          <div className="member-toolbar">
            <div className="member-toolbar-left">
              <button
                type="button"
                className="btn-pill btn-primary-glow btn-sm"
                onClick={() => setTeamModalState({ open: true, team: null })}
              >
                + Add Team
              </button>
              <button type="button" className="btn-pill btn-sm" onClick={handleReplayTop3}>
                Show Top 3 ({state.top3DurationSec}s)
              </button>
              <div className="duration-group" role="group" aria-label="Top 3 display duration">
                {[3, 4, 5].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className="duration-btn"
                    aria-pressed={String(Number(state.top3DurationSec) === sec)}
                    onClick={() => updateDraft({ top3DurationSec: sec })}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn-pill btn-ghost btn-sm"
                onClick={() => setResetModalOpen(true)}
              >
                Reset Board
              </button>
              <button
                type="button"
                className="btn-pill btn-sm"
                onClick={() =>
                  downloadLeaderboardCSV(state.released.teams, state.released.gameNumber)
                }
                disabled={state.released.teams.length === 0}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Download CSV
              </button>
            </div>
            <div className="member-toolbar-right">
              <span className="status-chip">
                Public Screen: Game {formatGameCode(state.released.gameNumber)}
              </span>
            </div>
          </div>

          <section className="board-panel" aria-labelledby="board-heading">
            <div className="board-stage">
              <div hidden={spotlightState.open || gameBannerState.open}>
                <LeaderboardChart
                  ref={chartRef}
                  rankedTeams={displayedTeams}
                  emptyMessage='No teams yet. Click "+ Add Team" to add competing teams.'
                  isRacing={isRacing}
                  axisMaxOverride={raceState?.axisMax || null}
                  renderControls={renderMemberRowControls}
                  getMemberDelta={getMemberDelta}
                  ariaLabel="Editable team leaderboard"
                />
              </div>

              <Top3Spotlight
                open={spotlightState.open}
                top3Teams={releasedRanked.slice(0, 3)}
                gameNumber={spotlightState.gameNumber}
                durationSec={spotlightState.durationSec}
                onDone={() =>
                  runViewTransition(() => setSpotlightState((prev) => ({ ...prev, open: false })))
                }
              />

              <GameSpotlight
                open={gameBannerState.open}
                gameNumber={gameBannerState.gameNumber}
                durationSec={gameBannerState.durationSec}
                onDone={() =>
                  runViewTransition(() => setGameBannerState((prev) => ({ ...prev, open: false })))
                }
              />
            </div>
          </section>

          <aside className="member-dock" aria-label="Score release controls">
            <div className="dock-status">
              <span className="dock-dot" data-dirty={String(dirtyInfo.isDirty)} aria-hidden="true" />
              <span>
                {!dirtyInfo.isDirty
                  ? `Draft matches Public leaderboard (Game ${formatGameCode(state.released.gameNumber)})`
                  : dirtyInfo.totalChanges > 0
                    ? `${dirtyInfo.totalChanges} team change${dirtyInfo.totalChanges > 1 ? 's' : ''} staged for Game ${formatGameCode(draftGameNumber)} • Ready to release`
                    : `Game number updated to Game ${formatGameCode(draftGameNumber)} • Click Release Score to publish`}
              </span>
            </div>

            <div className="dock-actions">
              <button
                type="button"
                className="btn-pill btn-ghost btn-sm"
                disabled={!dirtyInfo.isDirty}
                onClick={handleDiscardDraft}
              >
                Discard Draft
              </button>

              <button
                type="button"
                className="btn-pill btn-primary-glow"
                disabled={releasing || isRacing}
                onClick={handleReleaseScore}
              >
                {releasing || isRacing ? 'Releasing...' : 'Release Score ↗'}
              </button>
            </div>
          </aside>
        </main>
      </div>

      <TeamModal
        open={teamModalState.open}
        team={teamModalState.team}
        existingTeams={state.draft.teams}
        onClose={() => setTeamModalState({ open: false, team: null })}
        onSave={handleSaveTeam}
        onDelete={handleDeleteTeam}
      />

      <ConfirmResetModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />

      <LoginModal
        open={(authReady && authChecked && !isAuthenticated) || passwordRecovery}
        dismissible={passwordRecovery}
        recoveryMode={passwordRecovery}
        onRecoveryComplete={() => showToast('Password updated.', { type: 'success' })}
        title="Admin Login"
        loginFn={login}
        onSuccess={() => showToast('Signed in to Admin Console.', { type: 'success' })}
        backLink={
          <Link to="/" className="btn-pill btn-ghost">
            Back to Public
          </Link>
        }
      />
    </>
  );
}
