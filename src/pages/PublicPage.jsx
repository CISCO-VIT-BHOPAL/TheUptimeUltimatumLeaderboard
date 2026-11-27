import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatGameCode } from '../data/constants.jsx';
import { useLeaderboard } from '../context/LeaderboardContext.jsx';
import { AmbientBackdrop } from '../components/AmbientBackdrop.jsx';
import { SiteHeader } from '../components/SiteHeader.jsx';
import { LeaderboardChart } from '../components/LeaderboardChart.jsx';
import { Top3Spotlight } from '../components/Top3Spotlight.jsx';
import { GameSpotlight } from '../components/GameSpotlight.jsx';
import { LoginModal } from '../components/LoginModal.jsx';
import { computeRankedTeams } from '../utils/ranking.jsx';
import { runViewTransition } from '../utils/domHelpers.jsx';
import { useReleaseRace } from '../utils/useReleaseRace.jsx';

const SEEN_RELEASE_KEY = 'uptime_seen_release_id';
const SEEN_SPOTLIGHT_KEY = 'uptime_seen_spotlight_id';
const SEEN_GAME_BANNER_KEY = 'uptime_seen_game_banner_id';

export function PublicPage() {
  const navigate = useNavigate();
  const {
    state,
    ready,
    isAuthenticated,
    passwordRecovery,
    liveEvent,
    login,
    verifyAuth,
    showToast,
    announcePolite,
  } = useLeaderboard();

  const [loginOpen, setLoginOpen] = useState(false);
  const [spotlightState, setSpotlightState] = useState({ open: false, gameNumber: 1, durationSec: 4 });
  const [gameBannerState, setGameBannerState] = useState({ open: false, gameNumber: 1, durationSec: 3 });

  const chartRef = useRef(null);
  const lastSeqHandledRef = useRef(0);
  const bootCheckedRef = useRef(false);

  const handleRaceComplete = useCallback(() => {}, []);

  const { raceState, isRacing, startRace, stopRace } = useReleaseRace({
    onBeforeFrame: () => chartRef.current?.capturePositions(),
    onComplete: handleRaceComplete,
  });

  useEffect(() => {
    document.title = 'The Uptime Ultimatum | Leaderboard';
    verifyAuth();
  }, [verifyAuth]);

  useEffect(() => {
    const onFocus = () => {
      verifyAuth();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [verifyAuth]);

  const releasedGameNum = state.released.gameNumber || 1;
  const steadyRankedTeams = useMemo(
    () => computeRankedTeams(state.released.teams),
    [state.released.teams]
  );

  const displayedTeams = raceState ? raceState.teams : steadyRankedTeams;
  const top3Teams = useMemo(() => steadyRankedTeams.slice(0, 3), [steadyRankedTeams]);

  const triggerReleaseSequence = useCallback(
    (relMeta, nextReleasedTeams) => {
      const teamsToRun = nextReleasedTeams || state.released.teams;
      setSpotlightState((prev) => ({ ...prev, open: false }));
      setGameBannerState((prev) => ({ ...prev, open: false }));

      const rankedNow = computeRankedTeams(teamsToRun);
      const leader = rankedNow[0];
      if (leader) {
        announcePolite(
          `Game ${formatGameCode(relMeta.gameNumber)} scores released. ${leader.name} leads with ${leader.displayScore} points.`
        );
      }

      startRace(relMeta, teamsToRun, { durationMs: 4800, settleMs: 900 });
    },
    [announcePolite, startRace, state.released.teams]
  );

  const triggerGameBanner = useCallback(
    (bannerMeta) => {
      stopRace();
      runViewTransition(() => {
        setSpotlightState((prev) => ({ ...prev, open: false }));
        setGameBannerState({
          open: true,
          gameNumber: bannerMeta.gameNumber,
          durationSec: bannerMeta.durationSec || 3,
        });
      });
      announcePolite(`Now starting Game ${formatGameCode(bannerMeta.gameNumber)}.`);
    },
    [announcePolite, stopRace]
  );

  useEffect(() => {
    if (!ready || bootCheckedRef.current) return;
    bootCheckedRef.current = true;

    const rel = state.lastRelease;
    const relAgeMs = rel?.releasedAt ? Date.now() - Date.parse(rel.releasedAt) : Infinity;
    const seenReleaseId = sessionStorage.getItem(SEEN_RELEASE_KEY);

    const gb = state.gameBannerTrigger;
    const gbAgeMs = gb?.triggeredAt ? Date.now() - Date.parse(gb.triggeredAt) : Infinity;
    const seenGbId = sessionStorage.getItem(SEEN_GAME_BANNER_KEY);

    const spot = state.spotlightTrigger;
    const spotAgeMs = spot?.triggeredAt ? Date.now() - Date.parse(spot.triggeredAt) : Infinity;
    const seenSpotId = sessionStorage.getItem(SEEN_SPOTLIGHT_KEY);

    if (rel && rel.id !== seenReleaseId && relAgeMs < 60000) {
      sessionStorage.setItem(SEEN_RELEASE_KEY, rel.id);
      if (spot?.id) sessionStorage.setItem(SEEN_SPOTLIGHT_KEY, spot.id);
      if (gb?.id) sessionStorage.setItem(SEEN_GAME_BANNER_KEY, gb.id);
      triggerReleaseSequence(rel, state.released.teams);
    } else if (spot && spot.id !== seenSpotId && spotAgeMs < 20000 && state.released.teams.length > 0) {
      sessionStorage.setItem(SEEN_SPOTLIGHT_KEY, spot.id);
      if (rel?.id) sessionStorage.setItem(SEEN_RELEASE_KEY, rel.id);
      if (gb?.id) sessionStorage.setItem(SEEN_GAME_BANNER_KEY, gb.id);
      runViewTransition(() => {
        setGameBannerState((prev) => ({ ...prev, open: false }));
        setSpotlightState({
          open: true,
          gameNumber: spot.gameNumber,
          durationSec: spot.durationSec || 4,
        });
      });
    } else if (gb && gb.id !== seenGbId && gbAgeMs < 20000) {
      sessionStorage.setItem(SEEN_GAME_BANNER_KEY, gb.id);
      if (rel?.id) sessionStorage.setItem(SEEN_RELEASE_KEY, rel.id);
      if (spot?.id) sessionStorage.setItem(SEEN_SPOTLIGHT_KEY, spot.id);
      triggerGameBanner(gb);
    } else {
      if (rel?.id) sessionStorage.setItem(SEEN_RELEASE_KEY, rel.id);
      if (spot?.id) sessionStorage.setItem(SEEN_SPOTLIGHT_KEY, spot.id);
      if (gb?.id) sessionStorage.setItem(SEEN_GAME_BANNER_KEY, gb.id);
    }
  }, [
    ready,
    state.lastRelease,
    state.spotlightTrigger,
    state.gameBannerTrigger,
    state.released.teams,
    triggerReleaseSequence,
    triggerGameBanner,
  ]);

  useEffect(() => {
    if (!liveEvent || liveEvent.seq <= lastSeqHandledRef.current) return;
    lastSeqHandledRef.current = liveEvent.seq;

    const nextState = liveEvent.state;
    if (liveEvent.type === 'release' && nextState.lastRelease) {
      const rel = nextState.lastRelease;
      if (rel.id !== sessionStorage.getItem(SEEN_RELEASE_KEY)) {
        sessionStorage.setItem(SEEN_RELEASE_KEY, rel.id);
        triggerReleaseSequence(rel, nextState.released.teams);
        showToast(`Game ${formatGameCode(rel.gameNumber)} scores released!`, { type: 'success' });
      }
      return;
    }

    if (liveEvent.type === 'game_banner' && nextState.gameBannerTrigger) {
      const gb = nextState.gameBannerTrigger;
      if (gb.id !== sessionStorage.getItem(SEEN_GAME_BANNER_KEY)) {
        sessionStorage.setItem(SEEN_GAME_BANNER_KEY, gb.id);
        triggerGameBanner(gb);
      }
      return;
    }

    if (liveEvent.type === 'spotlight' && nextState.spotlightTrigger) {
      const spot = nextState.spotlightTrigger;
      if (spot.id !== sessionStorage.getItem(SEEN_SPOTLIGHT_KEY) && nextState.released.teams.length > 0) {
        sessionStorage.setItem(SEEN_SPOTLIGHT_KEY, spot.id);
        stopRace();
        runViewTransition(() => {
          setGameBannerState((prev) => ({ ...prev, open: false }));
          setSpotlightState({
            open: true,
            gameNumber: spot.gameNumber,
            durationSec: spot.durationSec || 4,
          });
        });
      }
      return;
    }

    if (liveEvent.type === 'state') {
      stopRace();
      runViewTransition(() => {
        setGameBannerState((prev) => ({ ...prev, open: false }));
        setSpotlightState((prev) => ({ ...prev, open: false }));
      });
    }
  }, [liveEvent, showToast, triggerReleaseSequence, triggerGameBanner, stopRace]);

  const handleCloseSpotlight = useCallback(() => {
    runViewTransition(() => {
      setSpotlightState((prev) => ({ ...prev, open: false }));
    });
  }, []);

  const handleCloseGameBanner = useCallback(() => {
    runViewTransition(() => {
      setGameBannerState((prev) => ({ ...prev, open: false }));
    });
  }, []);

  const handleLoginClick = async () => {
    const authed = await verifyAuth();
    if (authed) {
      navigate('/admin');
      return;
    }
    setLoginOpen(true);
  };

  const overlayActive = spotlightState.open || gameBannerState.open;

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to leaderboard
      </a>

      <AmbientBackdrop idSuffix="public" />

      <div className="app-shell">
        <SiteHeader
          actions={
            <button type="button" className="btn-pill" onClick={handleLoginClick}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M7 11V7a5 5 0 0 1 10 0v4M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>{isAuthenticated ? 'Admin Console ↗' : 'Admin Login'}</span>
            </button>
          }
        />

        <main id="main-content" className="main-content" tabIndex={-1}>
          <div className="board-hero-bar">
            <h2 id="board-heading" className="board-heading-display">
              Game {formatGameCode(releasedGameNum)}
            </h2>
          </div>

          <section className="board-panel" aria-labelledby="board-heading">
            <div className="board-stage">
              <div id="leaderboard-view" hidden={overlayActive}>
                <LeaderboardChart
                  ref={chartRef}
                  rankedTeams={displayedTeams}
                  emptyMessage="No teams added yet. Teams will appear here once added from Admin Login."
                  isRacing={isRacing}
                  axisMaxOverride={raceState?.axisMax || null}
                  ariaLabel="Team leaderboard"
                />
              </div>

              <Top3Spotlight
                open={spotlightState.open}
                top3Teams={top3Teams}
                gameNumber={spotlightState.gameNumber}
                durationSec={spotlightState.durationSec}
                onDone={handleCloseSpotlight}
              />

              <GameSpotlight
                open={gameBannerState.open}
                gameNumber={gameBannerState.gameNumber}
                durationSec={gameBannerState.durationSec}
                onDone={handleCloseGameBanner}
              />
            </div>
          </section>
        </main>
      </div>

      <LoginModal
        open={loginOpen || passwordRecovery}
        onClose={() => setLoginOpen(false)}
        recoveryMode={passwordRecovery}
        onRecoveryComplete={() => {
          showToast('Password updated.', { type: 'success' });
          navigate('/admin');
        }}
        loginFn={login}
        onSuccess={() => {
          setLoginOpen(false);
          navigate('/admin');
        }}
      />
    </>
  );
}
