import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatGameCode, getGameMeta } from '../data/constants.jsx';
import { GameIcon, PixelLockIcon, PixelSparkleIcon, TerminalPixelIcon } from '../components/PixelIcons.jsx';
import { useLeaderboard } from '../context/LeaderboardContext.jsx';
import { AmbientBackdrop } from '../components/AmbientBackdrop.jsx';
import { SiteHeader } from '../components/SiteHeader.jsx';
import { LeaderboardChart } from '../components/LeaderboardChart.jsx';
import { Top3Spotlight } from '../components/Top3Spotlight.jsx';
import { GameSpotlight } from '../components/GameSpotlight.jsx';
import { PixelMascots } from '../components/PixelMascots.jsx';
import { LoginModal } from '../components/LoginModal.jsx';
import { computeRankedTeams } from '../utils/ranking.jsx';
import { runViewTransition } from '../utils/domHelpers.jsx';
import { useReleaseRace } from '../utils/useReleaseRace.jsx';

const SEEN_RELEASE_KEY = 'uptime_seen_release_id';
const SEEN_SPOTLIGHT_KEY = 'uptime_seen_spotlight_id';
const SEEN_GAME_BANNER_KEY = 'uptime_seen_game_banner_id';
const TEAMS_PER_PAGE = 10;

function PixelCrownArt() {
  return (
    <svg className="game-badge-crown" viewBox="0 0 18 14" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="2" width="2" height="2" fill="#fff3a8" />
      <rect x="8" y="0" width="2" height="2" fill="#fff3a8" />
      <rect x="15" y="2" width="2" height="2" fill="#fff3a8" />
      <rect x="1" y="4" width="2" height="7" fill="#ffd426" />
      <rect x="15" y="4" width="2" height="7" fill="#e89a00" />
      <rect x="3" y="6" width="2" height="5" fill="#ffd426" />
      <rect x="13" y="6" width="2" height="5" fill="#e89a00" />
      <rect x="5" y="5" width="2" height="6" fill="#ffd426" />
      <rect x="11" y="5" width="2" height="6" fill="#f5b400" />
      <rect x="7" y="2" width="4" height="9" fill="#ffd426" />
      <rect x="8" y="2" width="1" height="6" fill="#fff3a8" />
      <rect x="1" y="11" width="16" height="3" fill="#e89a00" />
      <rect x="4" y="12" width="2" height="1" fill="#ff3df0" />
      <rect x="8" y="12" width="2" height="1" fill="#00e5ff" />
      <rect x="12" y="12" width="2" height="1" fill="#ff3df0" />
    </svg>
  );
}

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
  const [leaderboardPage, setLeaderboardPage] = useState(0);
  const [teamSearch, setTeamSearch] = useState('');
  const [spotlightState, setSpotlightState] = useState({ open: false, gameNumber: 1, durationSec: 4 });
  const [gameBannerState, setGameBannerState] = useState({ open: false, gameNumber: 1, durationSec: 5 });

  const chartRef = useRef(null);
  const lastSeqHandledRef = useRef(0);
  const bootCheckedRef = useRef(false);

  const handleRaceComplete = useCallback(() => { }, []);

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
  const normalizedTeamSearch = teamSearch.trim().toLocaleLowerCase();
  const filteredTeams = useMemo(() => {
    if (!normalizedTeamSearch) return displayedTeams;
    return displayedTeams.filter((team) => team.name.toLocaleLowerCase().includes(normalizedTeamSearch));
  }, [displayedTeams, normalizedTeamSearch]);
  const pageCount = Math.max(1, Math.ceil(filteredTeams.length / TEAMS_PER_PAGE));
  const activePage = Math.min(leaderboardPage, pageCount - 1);
  const pageTeams = useMemo(
    () => filteredTeams.slice(activePage * TEAMS_PER_PAGE, (activePage + 1) * TEAMS_PER_PAGE),
    [filteredTeams, activePage]
  );

  useEffect(() => {
    setLeaderboardPage(0);
  }, [releasedGameNum, normalizedTeamSearch]);

  useEffect(() => {
    setLeaderboardPage((page) => Math.min(page, pageCount - 1));
  }, [pageCount]);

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
          durationSec: bannerMeta.durationSec || 5,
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

    if (liveEvent.type === 'state' && !nextState.lastRelease) {
      stopRace();
    }
  }, [liveEvent, triggerReleaseSequence, triggerGameBanner, stopRace]);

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
  const currentGame = state.games.length ? getGameMeta(releasedGameNum, state.games) : null;

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to leaderboard
      </a>

      <AmbientBackdrop idSuffix="public" />

      <div className="app-shell">
        <SiteHeader
          actions={
            <button type="button" className="btn-pill" onClick={handleLoginClick} data-testid="public-admin-login-button">
              <PixelLockIcon size={15} />
              <span>{isAuthenticated ? 'Admin Console ↗' : 'Admin Login'}</span>
            </button>
          }
        />

        <main id="main-content" className="main-content public-board" tabIndex={-1}>
          <div className="board-hero-bar">
            <div className="game-badge-wrap" data-testid="public-round-badge">
              <PixelCrownArt />
              <div className="badge-frame">
                <div className="badge-ring">
                  <div className="game-badge-card">
                    <span className="game-badge-icon" aria-hidden="true">
                      {currentGame
                        ? <GameIcon gameNumber={currentGame.number} size={30} />
                        : <TerminalPixelIcon size={30} />}
                    </span>
                    <div className="game-badge-text">
                      <span className="game-badge-round" data-testid="public-round-label">
                        {currentGame
                          ? `Round ${currentGame.code} / ${formatGameCode(state.games.length)}`
                          : 'Game list not set'}
                      </span>
                      <h2 id="board-heading" className="board-heading-display" data-testid="public-game-name">
                        {currentGame?.name || 'Awaiting first game'}
                      </h2>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="motto-strip" aria-label="Event motto" data-testid="public-motto-strip">
              <PixelSparkleIcon size={18} />
              <span>OUTSMART. OUTPLAY. OUTLAST.</span>
              <PixelSparkleIcon size={18} />
            </div>
          </div>

          <section className="board-panel" aria-labelledby="board-heading" data-testid="public-leaderboard-panel">
            <div className="board-frame" aria-hidden="true">
              <span className="board-frame-edge" />
              <span className="board-frame-fill" />
              <span className="board-frame-stripes is-tl" />
              <span className="board-frame-stripes is-br" />
              <span className="board-frame-tick is-tl" />
              <span className="board-frame-tick is-br" />
            </div>
            <div className="arcade-wheel-stage" aria-hidden="true">
              <span className="wheel-glow" />
              <img className="arcade-wheel-art" src="/arcade-wheel.png" alt="" />
              <span className="wheel-sparkle s1" />
              <span className="wheel-sparkle s2" />
              <span className="wheel-sparkle s3" />
              <span className="wheel-sparkle s4" />
            </div>
            <div className="leaderboard-search-row">
              <label className="leaderboard-search">
                <span className="visually-hidden">Search teams</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.5" />
                  <path d="m15.6 15.6 5 5" />
                </svg>
                <input
                  type="search"
                  value={teamSearch}
                  onChange={(event) => setTeamSearch(event.target.value)}
                  placeholder="Search your team..."
                  autoComplete="off"
                  spellCheck="false"
                  data-testid="public-team-search-input"
                />
              </label>
              <span className="leaderboard-search-count" aria-live="polite" data-testid="public-team-count">
                {normalizedTeamSearch
                  ? `${filteredTeams.length} match${filteredTeams.length === 1 ? '' : 'es'}`
                  : `${displayedTeams.length} team${displayedTeams.length === 1 ? '' : 's'}`}
              </span>
            </div>
            <div className="board-stage">
              <div id="leaderboard-view" hidden={overlayActive}>
                <LeaderboardChart
                  ref={chartRef}
                  rankedTeams={pageTeams}
                  emptyMessage={normalizedTeamSearch
                    ? `No teams found for “${teamSearch.trim()}”. Try another name.`
                    : state.games.length
                      ? 'No teams added yet. Teams will appear here once added from Admin Login.'
                      : 'The admin can add the first game from the Admin Console.'}
                  isRacing={isRacing}
                  axisMaxOverride={raceState?.axisMax || null}
                  axisPaddingFactor={1}
                  showHeaderIcons
                  ariaLabel="Team leaderboard"
                />
              </div>

              <Top3Spotlight
                open={spotlightState.open}
                top3Teams={top3Teams}
                gameNumber={spotlightState.gameNumber}
                games={state.games}
                durationSec={spotlightState.durationSec}
                onDone={handleCloseSpotlight}
              />

              <GameSpotlight
                open={gameBannerState.open}
                gameNumber={gameBannerState.gameNumber}
                games={state.games}
                durationSec={gameBannerState.durationSec}
                onDone={handleCloseGameBanner}
              />
            </div>

            {!overlayActive && filteredTeams.length > TEAMS_PER_PAGE && (
              <nav className="leaderboard-pagination" aria-label="Leaderboard pages">
                <span className="leaderboard-pagination-range">
                  Showing <strong>{activePage * TEAMS_PER_PAGE + 1}&ndash;{Math.min((activePage + 1) * TEAMS_PER_PAGE, filteredTeams.length)}</strong>
                  {' '}of <strong>{filteredTeams.length}</strong> teams
                </span>
                <div className="leaderboard-pagination-controls">
                  <button
                    type="button"
                    className="leaderboard-page-btn"
                    onClick={() => setLeaderboardPage((page) => Math.max(0, page - 1))}
                    disabled={activePage === 0}
                    aria-label="Show previous 10 teams"
                  >
                    Previous
                  </button>
                  <span className="leaderboard-page-count" aria-live="polite">
                    Page {activePage + 1} / {pageCount}
                  </span>
                  <button
                    type="button"
                    className="leaderboard-page-btn"
                    onClick={() => setLeaderboardPage((page) => Math.min(page + 1, pageCount - 1))}
                    disabled={activePage >= pageCount - 1}
                    aria-label="Show next 10 teams"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </section>
        </main>

        <footer className="arcade-footer">
          <strong>Cisco Community VITB</strong> &bull; samVITya &bull; Office of Students&rsquo; Welfare &bull; VIT Bhopal University
        </footer>
        <PixelMascots />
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
