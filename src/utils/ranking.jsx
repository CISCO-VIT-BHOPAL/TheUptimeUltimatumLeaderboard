export function getTeamScore(team) {
  if (typeof team?.score === 'number' && Number.isFinite(team.score)) {
    return Math.max(0, Math.round(team.score));
  }
  if (team?.scores && typeof team.scores === 'object') {
    let sum = 0;
    for (let g = 1; g <= 6; g += 1) {
      sum += Number(team.scores[g] ?? team.scores[String(g)] ?? 0);
    }
    return Math.max(0, Math.round(sum));
  }
  return 0;
}

export function computeRankedTeams(teams) {
  const enriched = (teams || []).map((t) => ({
    ...t,
    displayScore: getTeamScore(t),
  }));

  enriched.sort((a, b) => b.displayScore - a.displayScore);

  let currentRank = 1;
  return enriched.map((team, idx) => {
    if (idx > 0) {
      const prevScore = enriched[idx - 1].displayScore;
      // Tie ranks only when teams have scored (> 0); keep 1..N sequential at 0 points
      if (team.displayScore === 0 || team.displayScore < prevScore) {
        currentRank = idx + 1;
      }
    }
    return {
      ...team,
      rank: currentRank,
      position: idx + 1,
    };
  });
}

export function computeNiceAxis(maxScore) {
  const target = Math.max(100, Math.ceil(maxScore * 1.12));
  const rawStep = target / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const niceBases = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10];
  let step = magnitude * 10;
  for (const base of niceBases) {
    const candidate = base * magnitude;
    if (candidate >= rawStep) {
      step = candidate;
      break;
    }
  }
  step = Math.max(25, Math.round(step));
  return {
    max: step * 4,
    ticks: [0, step, step * 2, step * 3, step * 4],
  };
}

export function sanitizeViewTransitionId(id) {
  return String(id || 'row').replace(/[^a-zA-Z0-9_-]/g, '-');
}
