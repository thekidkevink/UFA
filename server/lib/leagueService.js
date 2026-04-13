const clone = (value) => JSON.parse(JSON.stringify(value));
const unique = (values) => [...new Set(values.filter(Boolean))];
const mapById = (items) => Object.fromEntries(items.map((item) => [item.id, item]));

const sortByKickoff = (matches, direction = "asc") =>
  [...matches].sort((left, right) => {
    const diff = new Date(left.kickoff).getTime() - new Date(right.kickoff).getTime();
    return direction === "asc" ? diff : -diff;
  });

const scoreMatch = (match) =>
  match.events
    .filter((event) => event.type === "goal")
    .reduce(
      (score, goal) => {
        if (goal.teamId === match.homeTeamId) score.home += 1;
        if (goal.teamId === match.awayTeamId) score.away += 1;
        return score;
      },
      { home: 0, away: 0 }
    );

const normalizeMatchPayload = (payload, state, existingId) => {
  if (!payload.homeTeamId || !payload.awayTeamId) {
    throw new Error("Home and away teams are required.");
  }
  if (payload.homeTeamId === payload.awayTeamId) {
    throw new Error("Home and away teams must be different.");
  }

  const playersById = mapById(state.players);
  const validatePlayer = (playerId, teamId) => playersById[playerId]?.teamId === teamId;

  const startersHome = unique(payload.lineups?.home?.starters ?? []);
  const startersAway = unique(payload.lineups?.away?.starters ?? []);
  const benchHome = unique(payload.lineups?.home?.bench ?? []).filter((playerId) => !startersHome.includes(playerId));
  const benchAway = unique(payload.lineups?.away?.bench ?? []).filter((playerId) => !startersAway.includes(playerId));

  if (startersHome.length > 11 || startersAway.length > 11) {
    throw new Error("Starting lineups cannot exceed 11 players.");
  }

  if (startersHome.some((playerId) => !validatePlayer(playerId, payload.homeTeamId))) {
    throw new Error("Selected home players do not belong to the chosen home team.");
  }
  if (startersAway.some((playerId) => !validatePlayer(playerId, payload.awayTeamId))) {
    throw new Error("Selected away players do not belong to the chosen away team.");
  }
  if (benchHome.some((playerId) => !validatePlayer(playerId, payload.homeTeamId))) {
    throw new Error("Selected home substitutes do not belong to the chosen home team.");
  }
  if (benchAway.some((playerId) => !validatePlayer(playerId, payload.awayTeamId))) {
    throw new Error("Selected away substitutes do not belong to the chosen away team.");
  }

  const normalizedEvents = [];
  (payload.events ?? []).forEach((event, index) => {
    if (!event.type || !event.teamId || !event.playerId || !validatePlayer(event.playerId, event.teamId)) {
      return;
    }

    const baseId = `${existingId ?? "match"}-event-${Date.now()}-${index}`;
    if (event.type === "goal") {
      const goalId = `${baseId}-goal`;
      normalizedEvents.push({
        id: goalId,
        type: "goal",
        teamId: event.teamId,
        playerId: event.playerId,
        minute: Number(event.minute) || 0
      });

      if (event.assistPlayerId && validatePlayer(event.assistPlayerId, event.teamId)) {
        normalizedEvents.push({
          id: `${goalId}-assist`,
          type: "assist",
          teamId: event.teamId,
          playerId: event.assistPlayerId,
          minute: Number(event.minute) || 0,
          linkedGoalId: goalId
        });
      }
      return;
    }

    normalizedEvents.push({
      id: `${baseId}-${event.type}`,
      type: event.type,
      teamId: event.teamId,
      playerId: event.playerId,
      minute: Number(event.minute) || 0
    });
  });

  const substitutions = (payload.substitutions ?? [])
    .filter((entry) => entry.teamId && entry.playerOutId && entry.playerInId)
    .map((entry, index) => ({
      id: `${existingId ?? "match"}-sub-${Date.now()}-${index}`,
      teamId: entry.teamId,
      minute: Number(entry.minute) || 0,
      playerOutId: entry.playerOutId,
      playerInId: entry.playerInId
    }))
    .filter(
      (entry) =>
        validatePlayer(entry.playerOutId, entry.teamId) && validatePlayer(entry.playerInId, entry.teamId)
    );

  return {
    id: existingId ?? `match-${Date.now()}`,
    matchday: Number(payload.matchday) || 1,
    kickoff: payload.kickoff,
    venue: payload.venue || "Main Campus Ground",
    homeTeamId: payload.homeTeamId,
    awayTeamId: payload.awayTeamId,
    refereeId: payload.refereeId || null,
    status: payload.status === "completed" ? "completed" : "upcoming",
    lineups: {
      home: { starters: startersHome, bench: benchHome },
      away: { starters: startersAway, bench: benchAway }
    },
    substitutions,
    events: normalizedEvents
  };
};

export const createLeagueStore = (initialState) => {
  let state = clone(initialState);

  const getTeamsMap = () => mapById(state.teams);
  const getPlayersMap = () => mapById(state.players);
  const getRefereesMap = () => mapById(state.referees);
  const getCompletedMatches = () => state.matches.filter((match) => match.status === "completed");

  const getStandings = () => {
    const table = Object.fromEntries(
      state.teams.map((team) => [
        team.id,
        {
          teamId: team.id,
          team,
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          goalDifference: 0,
          points: 0
        }
      ])
    );

    getCompletedMatches().forEach((match) => {
      const score = scoreMatch(match);
      const home = table[match.homeTeamId];
      const away = table[match.awayTeamId];
      if (!home || !away) return;

      home.played += 1;
      away.played += 1;
      home.goalsFor += score.home;
      home.goalsAgainst += score.away;
      away.goalsFor += score.away;
      away.goalsAgainst += score.home;

      if (score.home > score.away) {
        home.wins += 1;
        away.losses += 1;
        home.points += 3;
      } else if (score.home < score.away) {
        away.wins += 1;
        home.losses += 1;
        away.points += 3;
      } else {
        home.draws += 1;
        away.draws += 1;
        home.points += 1;
        away.points += 1;
      }
    });

    return Object.values(table)
      .map((row) => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((left, right) => {
        if (right.points !== left.points) return right.points - left.points;
        if (right.goalDifference !== left.goalDifference) return right.goalDifference - left.goalDifference;
        if (right.goalsFor !== left.goalsFor) return right.goalsFor - left.goalsFor;
        return left.team.name.localeCompare(right.team.name);
      })
      .map((row, index) => ({ ...row, position: index + 1 }));
  };

  const getPlayerStats = () => {
    const stats = Object.fromEntries(
      state.players.map((player) => [
        player.id,
        {
          playerId: player.id,
          player,
          team: state.teams.find((team) => team.id === player.teamId),
          appearances: 0,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0
        }
      ])
    );

    getCompletedMatches().forEach((match) => {
      const appearanceIds = unique([
        ...(match.lineups?.home?.starters ?? []),
        ...(match.lineups?.away?.starters ?? []),
        ...(match.substitutions ?? []).map((substitution) => substitution.playerInId)
      ]);
      appearanceIds.forEach((playerId) => {
        if (stats[playerId]) {
          stats[playerId].appearances += 1;
        }
      });

      match.events.forEach((event) => {
        const row = stats[event.playerId];
        if (!row) return;
        if (event.type === "goal") row.goals += 1;
        if (event.type === "assist") row.assists += 1;
        if (event.type === "yellow_card") row.yellowCards += 1;
        if (event.type === "red_card") row.redCards += 1;
      });
    });

    return Object.values(stats).sort((left, right) => {
      if (right.goals !== left.goals) return right.goals - left.goals;
      if (right.assists !== left.assists) return right.assists - left.assists;
      return left.player.name.localeCompare(right.player.name);
    });
  };

  const getLeaderboards = () => {
    const stats = getPlayerStats();
    return {
      scorers: [...stats].sort((left, right) => right.goals - left.goals || right.assists - left.assists).slice(0, 6),
      assists: [...stats].sort((left, right) => right.assists - left.assists || right.goals - left.goals).slice(0, 6),
      cards: [...stats]
        .sort((left, right) => right.redCards - left.redCards || right.yellowCards - left.yellowCards)
        .slice(0, 6)
    };
  };

  const enrichMatch = (match) => {
    const teamsMap = getTeamsMap();
    const playersMap = getPlayersMap();
    const refereesMap = getRefereesMap();
    const assistMap = Object.fromEntries(
      match.events
        .filter((event) => event.type === "assist" && event.linkedGoalId)
        .map((event) => [event.linkedGoalId, event])
    );

    return {
      ...match,
      homeTeam: teamsMap[match.homeTeamId],
      awayTeam: teamsMap[match.awayTeamId],
      referee: match.refereeId ? refereesMap[match.refereeId] : null,
      score: scoreMatch(match),
      lineupsDetailed: {
        home: {
          starters: (match.lineups?.home?.starters ?? []).map((playerId) => playersMap[playerId]).filter(Boolean),
          bench: (match.lineups?.home?.bench ?? []).map((playerId) => playersMap[playerId]).filter(Boolean)
        },
        away: {
          starters: (match.lineups?.away?.starters ?? []).map((playerId) => playersMap[playerId]).filter(Boolean),
          bench: (match.lineups?.away?.bench ?? []).map((playerId) => playersMap[playerId]).filter(Boolean)
        }
      },
      substitutionsDetailed: (match.substitutions ?? [])
        .map((substitution) => ({
          ...substitution,
          playerOut: playersMap[substitution.playerOutId],
          playerIn: playersMap[substitution.playerInId]
        }))
        .filter((substitution) => substitution.playerOut && substitution.playerIn)
        .sort((left, right) => left.minute - right.minute),
      eventFeed: [...match.events]
        .sort((left, right) => left.minute - right.minute)
        .map((event) => ({
          ...event,
          player: playersMap[event.playerId],
          assistPlayer: event.type === "goal" && assistMap[event.id] ? playersMap[assistMap[event.id].playerId] : null
        })),
      scorers: match.events
        .filter((event) => event.type === "goal")
        .map((event) => ({
          id: event.id,
          minute: event.minute,
          teamId: event.teamId,
          player: playersMap[event.playerId],
          assistPlayer: assistMap[event.id] ? playersMap[assistMap[event.id].playerId] : null
        }))
    };
  };

  const getTeamSeasonStats = (teamId) => {
    const standingsRow = getStandings().find((row) => row.teamId === teamId);
    return {
      standings: standingsRow,
      matchesPlayed: standingsRow?.played ?? 0,
      recentMatches: sortByKickoff(
        state.matches.filter((match) => match.homeTeamId === teamId || match.awayTeamId === teamId),
        "desc"
      )
        .slice(0, 5)
        .map(enrichMatch),
      squadSize: state.players.filter((player) => player.teamId === teamId).length
    };
  };

  const api = {
    getOverview: () => {
      const standings = getStandings();
      const leaderboards = getLeaderboards();
      const latestResults = sortByKickoff(getCompletedMatches(), "desc").slice(0, 4).map(enrichMatch);
      const upcomingFixtures = sortByKickoff(
        state.matches.filter((match) => match.status === "upcoming"),
        "asc"
      )
        .slice(0, 4)
        .map(enrichMatch);

      return {
        league: state.league,
        latestResults,
        upcomingFixtures,
        standings: standings.slice(0, 6),
        leaderboards,
        featuredStats: {
          topScorer: leaderboards.scorers[0] ?? null,
          bestAttack: [...standings].sort((left, right) => right.goalsFor - left.goalsFor)[0] ?? null,
          bestDefense: [...standings].sort((left, right) => left.goalsAgainst - right.goalsAgainst)[0] ?? null,
          nextFixture: upcomingFixtures[0] ?? null
        }
      };
    },
    getStandings,
    getLeaderboards,
    getTeams: () =>
      state.teams.map((team) => ({
        ...team,
        season: getTeamSeasonStats(team.id)
      })),
    getTeamById: (teamId) => {
      const team = state.teams.find((entry) => entry.id === teamId);
      if (!team) return null;
      return {
        ...team,
        squad: state.players.filter((player) => player.teamId === teamId),
        captain: state.players.find((player) => player.id === team.captainId) ?? null,
        season: getTeamSeasonStats(teamId)
      };
    },
    getPlayers: (search = "") => {
      const query = search.trim().toLowerCase();
      return getPlayerStats().filter(({ player, team }) => {
        if (!query) return true;
        return `${player.name} ${team?.name ?? ""}`.toLowerCase().includes(query);
      });
    },
    getPlayerById: (playerId) => {
      const row = getPlayerStats().find((entry) => entry.playerId === playerId);
      if (!row) return null;
      return {
        ...row,
        recentMatches: sortByKickoff(
          getCompletedMatches().filter((match) =>
            [
              ...(match.lineups?.home?.starters ?? []),
              ...(match.lineups?.away?.starters ?? []),
              ...(match.substitutions ?? []).flatMap((substitution) => [
                substitution.playerOutId,
                substitution.playerInId
              ])
            ].includes(playerId)
          ),
          "desc"
        )
          .slice(0, 5)
          .map(enrichMatch)
      };
    },
    getMatches: ({ status, search } = {}) => {
      const query = (search ?? "").trim().toLowerCase();
      const teamsMap = getTeamsMap();
      return sortByKickoff(
        state.matches.filter((match) => {
          if (status && match.status !== status) return false;
          if (!query) return true;
          const text = `${teamsMap[match.homeTeamId]?.name ?? ""} ${teamsMap[match.awayTeamId]?.name ?? ""} ${
            match.venue
          }`.toLowerCase();
          return text.includes(query);
        }),
        status === "completed" ? "desc" : "asc"
      ).map(enrichMatch);
    },
    getMatchById: (matchId) => {
      const match = state.matches.find((entry) => entry.id === matchId);
      return match ? enrichMatch(match) : null;
    },
    getAdminDashboard: () => {
      const matches = api.getMatches({});
      const standings = getStandings();
      return {
        counts: {
          teams: state.teams.length,
          players: state.players.length,
          referees: state.referees.length,
          matches: state.matches.length
        },
        pendingMatches: matches.filter((match) => match.status === "upcoming").slice(0, 5),
        recentResults: matches.filter((match) => match.status === "completed").slice(0, 5),
        leader: standings[0] ?? null
      };
    },
    getAdminLookups: () => ({
      teams: state.teams,
      players: state.players,
      referees: state.referees,
      matches: api.getMatches({})
    }),
    createTeam: (payload) => {
      const team = {
        id: payload.id?.trim() || payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: payload.name,
        shortName: payload.shortName,
        faculty: payload.faculty,
        coach: payload.coach,
        venue: payload.venue,
        founded: Number(payload.founded) || new Date().getFullYear(),
        crest: payload.crest || payload.shortName,
        colors: payload.colors ?? { primary: "#bb260b", secondary: "#ff9d00" },
        description: payload.description ?? "",
        captainId: payload.captainId || null
      };
      state.teams.push(team);
      return team;
    },
    updateTeam: (teamId, payload) => {
      const index = state.teams.findIndex((team) => team.id === teamId);
      if (index < 0) throw new Error("Team not found.");
      state.teams[index] = { ...state.teams[index], ...payload };
      return state.teams[index];
    },
    deleteTeam: (teamId) => {
      state.teams = state.teams.filter((team) => team.id !== teamId);
      state.players = state.players.filter((player) => player.teamId !== teamId);
      state.matches = state.matches.filter((match) => match.homeTeamId !== teamId && match.awayTeamId !== teamId);
      return true;
    },
    createPlayer: (payload) => {
      const player = {
        id: payload.id?.trim() || `${payload.teamId}-${Date.now()}`,
        name: payload.name,
        firstName: payload.name.split(" ")[0],
        lastName: payload.name.split(" ").slice(1).join(" "),
        teamId: payload.teamId,
        jerseyNumber: Number(payload.jerseyNumber) || 0,
        position: payload.position,
        bio: payload.bio || `${payload.name} is part of the squad.`,
        nationality: payload.nationality || "Namibia"
      };
      state.players.push(player);
      return player;
    },
    updatePlayer: (playerId, payload) => {
      const index = state.players.findIndex((player) => player.id === playerId);
      if (index < 0) throw new Error("Player not found.");
      state.players[index] = { ...state.players[index], ...payload };
      return state.players[index];
    },
    deletePlayer: (playerId) => {
      state.players = state.players.filter((player) => player.id !== playerId);
      state.matches = state.matches.map((match) => ({
        ...match,
        lineups: {
          home: {
            starters: (match.lineups?.home?.starters ?? []).filter((id) => id !== playerId),
            bench: (match.lineups?.home?.bench ?? []).filter((id) => id !== playerId)
          },
          away: {
            starters: (match.lineups?.away?.starters ?? []).filter((id) => id !== playerId),
            bench: (match.lineups?.away?.bench ?? []).filter((id) => id !== playerId)
          }
        },
        substitutions: (match.substitutions ?? []).filter(
          (substitution) => substitution.playerInId !== playerId && substitution.playerOutId !== playerId
        ),
        events: (match.events ?? []).filter((event) => event.playerId !== playerId)
      }));
      return true;
    },
    createReferee: (payload) => {
      const referee = {
        id: payload.id?.trim() || `ref-${Date.now()}`,
        name: payload.name,
        experience: payload.experience || "University Elite",
        hometown: payload.hometown || "Windhoek"
      };
      state.referees.push(referee);
      return referee;
    },
    updateReferee: (refereeId, payload) => {
      const index = state.referees.findIndex((referee) => referee.id === refereeId);
      if (index < 0) throw new Error("Referee not found.");
      state.referees[index] = { ...state.referees[index], ...payload };
      return state.referees[index];
    },
    deleteReferee: (refereeId) => {
      state.referees = state.referees.filter((referee) => referee.id !== refereeId);
      state.matches = state.matches.map((match) => ({
        ...match,
        refereeId: match.refereeId === refereeId ? null : match.refereeId
      }));
      return true;
    },
    createMatch: (payload) => {
      const match = normalizeMatchPayload(payload, state);
      state.matches.push(match);
      return enrichMatch(match);
    },
    updateMatch: (matchId, payload) => {
      const index = state.matches.findIndex((match) => match.id === matchId);
      if (index < 0) throw new Error("Match not found.");
      const updated = normalizeMatchPayload(payload, state, matchId);
      state.matches[index] = updated;
      return enrichMatch(updated);
    },
    deleteMatch: (matchId) => {
      state.matches = state.matches.filter((match) => match.id !== matchId);
      return true;
    }
  };

  return api;
};
