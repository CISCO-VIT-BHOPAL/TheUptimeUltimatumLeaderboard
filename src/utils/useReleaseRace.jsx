import { useCallback, useEffect, useRef, useState } from 'react';
import { computeNiceAxis, computeRankedTeams, getTeamScore } from './ranking.jsx';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function useReleaseRace({ onBeforeFrame, onComplete } = {}) {
  const [raceState, setRaceState] = useState(null);
  const rafRef = useRef(null);
  const settleTimerRef = useRef(null);
  const onBeforeFrameRef = useRef(onBeforeFrame);
  const onCompleteRef = useRef(onComplete);
  onBeforeFrameRef.current = onBeforeFrame;
  onCompleteRef.current = onComplete;

  const stopRace = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    clearTimeout(settleTimerRef.current);
    rafRef.current = null;
    settleTimerRef.current = null;
    setRaceState(null);
  }, []);

  useEffect(() => stopRace, [stopRace]);

  const startRace = useCallback(
    (relMeta, targetTeams, { durationMs = 4800, settleMs = 900 } = {}) => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(settleTimerRef.current);

      const finalRanked = computeRankedTeams(targetTeams);
      if (finalRanked.length === 0) {
        onCompleteRef.current?.(relMeta);
        return;
      }

      const prevScoreMap = new Map();
      const prevOrder = [];
      for (const p of relMeta?.previousStandings || []) {
        prevScoreMap.set(p.id, Number(p.total || 0));
        prevOrder.push(p.id);
      }

      const maxTarget = Math.max(0, ...finalRanked.map((t) => t.displayScore));
      const maxPrev = Math.max(0, ...Array.from(prevScoreMap.values()));
      const startAxisMax = computeNiceAxis(maxPrev).max;
      const targetAxisMax = computeNiceAxis(maxTarget).max;

      const entries = finalRanked.map((team) => {
        const startScore = prevScoreMap.has(team.id) ? prevScoreMap.get(team.id) : 0;
        const targetScore = team.displayScore;
        return {
          id: team.id,
          name: team.name,
          startScore,
          targetScore,
          finalRank: team.rank,
          prevOrderIdx: prevOrder.includes(team.id) ? prevOrder.indexOf(team.id) : 9999,
        };
      });

      const anyChange = entries.some((e) => e.startScore !== e.targetScore);
      if (!anyChange) {
        onCompleteRef.current?.(relMeta);
        return;
      }

      const buildFrameTeams = (easedProgress, isStart = false) => {
        const mapped = entries.map((e) => {
          const scoreDelta = e.targetScore - e.startScore;
          // Untouched teams stay strictly locked to their exact score on every frame
          const barScore =
            isStart || scoreDelta === 0
              ? e.startScore
              : e.startScore + scoreDelta * easedProgress;
          const liveScore = scoreDelta === 0 ? e.targetScore : Math.round(barScore);
          return {
            id: e.id,
            name: e.name,
            score: liveScore,
            displayScore: liveScore,
            barScore,
            prevOrderIdx: e.prevOrderIdx,
            scoreDelta,
            startScore: e.startScore,
          };
        });

        mapped.sort((a, b) => {
          if (b.barScore !== a.barScore) return b.barScore - a.barScore;
          if (b.displayScore !== a.displayScore) return b.displayScore - a.displayScore;
          return a.prevOrderIdx - b.prevOrderIdx;
        });

        let currentRank = 1;
        return mapped.map((item, idx) => {
          if (idx > 0) {
            const prevScore = mapped[idx - 1].displayScore;
            if (item.displayScore === 0 || item.displayScore < prevScore) {
              currentRank = idx + 1;
            }
          }
          return {
            ...item,
            rank: currentRank,
            position: idx + 1,
          };
        });
      };

      const startTeams = buildFrameTeams(0, true);
      const startRanks = new Map(startTeams.map((t) => [t.id, t.rank]));

      onBeforeFrameRef.current?.();
      setRaceState({
        id: relMeta.id,
        axisMax: startAxisMax,
        teams: startTeams.map((t) => ({
          ...t,
          rankChange: 0,
          climbed: false,
          dropped: false,
          finished: false,
        })),
        startRanks,
        finished: false,
      });

      let startTime = null;
      const tick = (now) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;
        const rawT = Math.min(1, elapsed / durationMs);
        const eased = easeInOutCubic(rawT);
        const liveAxisMax = startAxisMax + (targetAxisMax - startAxisMax) * eased;

        onBeforeFrameRef.current?.();

        const finished = rawT >= 1;
        const nextTeams = buildFrameTeams(eased, false).map((t) => {
          const startRank = startRanks.get(t.id) ?? t.rank;
          const rankChange = startRank - t.rank;
          return {
            ...t,
            rankChange,
            climbed: rankChange > 0,
            dropped: rankChange < 0,
            finished,
          };
        });

        setRaceState({
          id: relMeta.id,
          axisMax: liveAxisMax,
          teams: nextTeams,
          startRanks,
          finished,
        });

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          settleTimerRef.current = setTimeout(() => {
            setRaceState(null);
            onCompleteRef.current?.(relMeta);
          }, settleMs);
        }
      };

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(tick);
      });
    },
    []
  );

  return {
    raceState,
    isRacing: Boolean(raceState),
    startRace,
    stopRace,
  };
}

export function buildPreviousStandingsSnapshot(teams) {
  return (teams || []).map((t) => ({
    id: t.id,
    name: t.name,
    total: getTeamScore(t),
  }));
}
