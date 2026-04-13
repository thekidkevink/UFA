import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api";
import { EventFeed, LeaderboardTable, LineupPanel, MatchCard, StandingsTable } from "../../components/league";
import {
  EmptyState,
  ErrorState,
  LinkButton,
  LoadingState,
  PageHero,
  SearchField,
  SectionHeader,
  StatTile
} from "../../components/ui";

function useRemoteResource(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    apiFetch(path)
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path]);

  return { data, loading, error };
}

const dateFormatter = new Intl.DateTimeFormat("en", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});

const compactDateFormatter = new Intl.DateTimeFormat("en", {
  day: "2-digit",
  month: "short"
});

function filterBySearch(collection, query, selector) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return collection;
  return collection.filter((item) => selector(item).toLowerCase().includes(normalized));
}

export function HomePage() {
  const { data, loading, error } = useRemoteResource("/api/overview");

  if (loading) return <LoadingState label="Loading league overview..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow={data.league.season}
        title={data.league.name}
        description="A fast, modern showcase for university football with live standings, recent scorelines, upcoming fixtures, and player stories in one energetic experience."
        actions={
          <>
            <LinkButton to="/standings">See Standings</LinkButton>
            <LinkButton kind="secondary" to="/fixtures">
              Browse Fixtures
            </LinkButton>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="League Leader"
          value={data.standings[0]?.team.shortName ?? "TBD"}
          meta={`${data.standings[0]?.points ?? 0} points after ${data.standings[0]?.played ?? 0} matches`}
        />
        <StatTile
          label="Top Scorer"
          value={data.featuredStats.topScorer?.player.name ?? "No goals yet"}
          meta={`${data.featuredStats.topScorer?.goals ?? 0} goals`}
        />
        <StatTile
          label="Best Attack"
          value={data.featuredStats.bestAttack?.team.shortName ?? "TBD"}
          meta={`${data.featuredStats.bestAttack?.goalsFor ?? 0} goals scored`}
        />
        <StatTile
          label="Best Defense"
          value={data.featuredStats.bestDefense?.team.shortName ?? "TBD"}
          meta={`${data.featuredStats.bestDefense?.goalsAgainst ?? 0} goals conceded`}
        />
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <SectionHeader
            eyebrow="Latest"
            title="Recent Results"
            description="Quick access to the freshest scorelines from around the UFA campus grounds."
            action={<LinkButton kind="secondary" to="/results">All results</LinkButton>}
          />
          <div className="grid gap-4">
            {data.latestResults.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <SectionHeader
            eyebrow="Next Up"
            title="Upcoming Fixtures"
            description="What is coming next across the next two matchdays."
            action={<LinkButton kind="secondary" to="/fixtures">All fixtures</LinkButton>}
          />
          <div className="grid gap-4">
            {data.upcomingFixtures.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <SectionHeader
            eyebrow="Table"
            title="Standings Snapshot"
            description="Position changes automatically as completed match results are entered."
          />
          <StandingsTable rows={data.standings} />
        </div>

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
          <LeaderboardTable title="Top Scorers" rows={data.leaderboards.scorers} statKey="goals" statLabel="Goals" />
          <LeaderboardTable title="Top Assists" rows={data.leaderboards.assists} statKey="assists" statLabel="Assists" />
          <LeaderboardTable
            title="Disciplinary"
            rows={data.leaderboards.cards}
            statKey="yellowCards"
            statLabel="Yellow Cards"
          />
        </div>
      </div>
    </div>
  );
}

export function StandingsPage() {
  const { data, loading, error } = useRemoteResource("/api/standings");
  if (loading) return <LoadingState label="Calculating standings..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow="League Table"
        title="Standings"
        description="Played, wins, draws, losses, goal difference, and points are derived from finalized match data."
      />
      <StandingsTable rows={data} />
    </div>
  );
}

function MatchesPage({ title, eyebrow, description, path, emptyTitle }) {
  const { data, loading, error } = useRemoteResource(path);
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () => filterBySearch(data ?? [], search, (match) => `${match.homeTeam.name} ${match.awayTeam.name} ${match.venue}`),
    [data, search]
  );

  if (loading) return <LoadingState label="Loading matches..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero compact eyebrow={eyebrow} title={title} description={description} />
      <div className="surface-card-strong p-5">
        <SearchField value={search} onChange={setSearch} placeholder="Search by team or venue" />
      </div>
      {filtered.length ? (
        <div className="grid gap-4">
          {filtered.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      ) : (
        <EmptyState title={emptyTitle} description="Try a different search or add more matches from the admin side." />
      )}
    </div>
  );
}

export function FixturesPage() {
  return (
    <MatchesPage
      title="Fixtures"
      eyebrow="Upcoming"
      description="Track the next round of campus football with venues, kickoff times, and direct links to detailed match pages."
      path="/api/fixtures"
      emptyTitle="No fixtures match that search."
    />
  );
}

export function ResultsPage() {
  return (
    <MatchesPage
      title="Results"
      eyebrow="Completed"
      description="Review finalized outcomes, scorelines, and match detail pages for every completed fixture."
      path="/api/results"
      emptyTitle="No results match that search."
    />
  );
}

export function TeamsPage() {
  const { data, loading, error } = useRemoteResource("/api/teams");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => filterBySearch(data ?? [], search, (team) => `${team.name} ${team.faculty} ${team.coach}`),
    [data, search]
  );

  if (loading) return <LoadingState label="Loading teams..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow="Clubs"
        title="Teams"
        description="Every faculty side, all in one place, with squad depth, form, and season context."
      />
      <div className="surface-card-strong p-5">
        <SearchField value={search} onChange={setSearch} placeholder="Search by team, faculty, or coach" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((team) => (
          <Link
            key={team.id}
            to={`/teams/${team.id}`}
            className="surface-card-strong block p-5 transition hover:-translate-y-1"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-900/55">{team.faculty}</p>
                <h2 className="mt-2 text-xl font-extrabold text-flame-900">{team.name}</h2>
              </div>
              <div className="rounded-2xl px-3 py-2 text-sm font-bold text-white" style={{ background: team.colors.primary }}>
                {team.shortName}
              </div>
            </div>
            <p className="mt-4 text-sm text-stone-600">{team.description}</p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-white/85 px-3 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Points</p>
                <p className="mt-1 font-extrabold text-flame-900">{team.season.standings?.points ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-white/85 px-3 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Goals</p>
                <p className="mt-1 font-extrabold text-flame-900">{team.season.standings?.goalsFor ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-white/85 px-3 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Squad</p>
                <p className="mt-1 font-extrabold text-flame-900">{team.season.squadSize}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function TeamDetailPage() {
  const { teamId } = useParams();
  const { data, loading, error } = useRemoteResource(`/api/teams/${teamId}`);

  if (loading) return <LoadingState label="Loading team profile..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow={data.faculty}
        title={data.name}
        description={`${data.description} Home venue: ${data.venue}. Head coach: ${data.coach}.`}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Position" value={`#${data.season.standings?.position ?? "-"}`} meta={`${data.season.standings?.points ?? 0} points`} />
        <StatTile label="Played" value={data.season.standings?.played ?? 0} meta="Completed fixtures" />
        <StatTile label="Goals For" value={data.season.standings?.goalsFor ?? 0} meta="Scored this season" />
        <StatTile label="Captain" value={data.captain?.name ?? "TBC"} meta={data.captain?.position ?? "Squad"} />
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <SectionHeader eyebrow="Squad" title="Player List" description="Season roster with positions and shirt numbers." />
          <div className="surface-card-strong overflow-x-auto p-4">
            <table className="data-table min-w-[540px]">
              <thead>
                <tr>
                  <th>Player</th>
                  <th>Pos</th>
                  <th>#</th>
                </tr>
              </thead>
              <tbody>
                {data.squad.map((player) => (
                  <tr key={player.id}>
                    <td>
                      <Link className="font-bold text-flame-900 hover:text-ember-700" to={`/players/${player.id}`}>
                        {player.name}
                      </Link>
                    </td>
                    <td>{player.position}</td>
                    <td>{player.jerseyNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <SectionHeader eyebrow="Form" title="Recent Matches" description="Latest team performances and results." />
          <div className="grid gap-4">
            {data.season.recentMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlayersPage() {
  const { data, loading, error } = useRemoteResource("/api/players");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => filterBySearch(data ?? [], search, (row) => `${row.player.name} ${row.team?.name ?? ""}`),
    [data, search]
  );

  if (loading) return <LoadingState label="Loading players..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow="Player Index"
        title="Players"
        description="Search the season roster and compare goal, assist, appearance, and card totals."
      />
      <div className="surface-card-strong p-5">
        <SearchField value={search} onChange={setSearch} placeholder="Search players or teams" />
      </div>
      <div className="surface-card-strong overflow-x-auto p-4">
        <table className="data-table min-w-[880px]">
          <thead>
            <tr>
              <th>Player</th>
              <th>Team</th>
              <th>Pos</th>
              <th>Apps</th>
              <th>Goals</th>
              <th>Assists</th>
              <th>YC</th>
              <th>RC</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.playerId}>
                <td>
                  <Link className="font-bold text-flame-900 hover:text-ember-700" to={`/players/${row.playerId}`}>
                    {row.player.name}
                  </Link>
                </td>
                <td>{row.team?.name}</td>
                <td>{row.player.position}</td>
                <td>{row.appearances}</td>
                <td>{row.goals}</td>
                <td>{row.assists}</td>
                <td>{row.yellowCards}</td>
                <td>{row.redCards}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PlayerDetailPage() {
  const { playerId } = useParams();
  const { data, loading, error } = useRemoteResource(`/api/players/${playerId}`);

  if (loading) return <LoadingState label="Loading player profile..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow={data.team?.name ?? "Player"}
        title={data.player.name}
        description={`${data.player.position} - Shirt #${data.player.jerseyNumber}. ${data.player.bio}`}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatTile label="Appearances" value={data.appearances} />
        <StatTile label="Goals" value={data.goals} />
        <StatTile label="Assists" value={data.assists} />
        <StatTile label="Yellow Cards" value={data.yellowCards} />
        <StatTile label="Red Cards" value={data.redCards} />
      </div>

      <div className="space-y-4">
        <SectionHeader eyebrow="Recent Games" title="Latest Appearances" description="Recent completed matches involving this player." />
        <div className="grid gap-4">
          {data.recentMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function StatsPage() {
  const { data, loading, error } = useRemoteResource("/api/leaderboards");
  if (loading) return <LoadingState label="Loading leaderboards..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow="Leaderboards"
        title="Top Stats"
        description="Track the leaders for goals, assists, and disciplinary totals across the whole league."
      />
      <div className="grid gap-4 xl:grid-cols-3">
        <LeaderboardTable title="Top Scorers" rows={data.scorers} statKey="goals" statLabel="Goals" />
        <LeaderboardTable title="Top Assists" rows={data.assists} statKey="assists" statLabel="Assists" />
        <LeaderboardTable title="Most Booked" rows={data.cards} statKey="yellowCards" statLabel="Yellow Cards" />
      </div>
    </div>
  );
}

export function MatchDetailPage() {
  const { matchId } = useParams();
  const { data, loading, error } = useRemoteResource(`/api/matches/${matchId}`);

  if (loading) return <LoadingState label="Loading match details..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow={`Matchday ${data.matchday}`}
        title={`${data.homeTeam.shortName} vs ${data.awayTeam.shortName}`}
        description={`${dateFormatter.format(new Date(data.kickoff))} - ${data.venue} - Referee ${data.referee?.name ?? "TBC"}`}
      />

      <div className="surface-card-strong grid gap-6 p-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-900/55">{data.homeTeam.faculty}</p>
          <h2 className="mt-2 text-3xl font-extrabold text-flame-900">{data.homeTeam.name}</h2>
        </div>
        <div className="rounded-[24px] bg-flame-900 px-8 py-6 text-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-100">{data.status}</p>
          <p className="mt-3 font-display text-6xl leading-none tracking-[0.08em]">
            {data.status === "completed" ? `${data.score.home}-${data.score.away}` : "VS"}
          </p>
        </div>
        <div className="text-left lg:text-right">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-900/55">{data.awayTeam.faculty}</p>
          <h2 className="mt-2 text-3xl font-extrabold text-flame-900">{data.awayTeam.name}</h2>
        </div>
      </div>

      {data.status === "completed" ? (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <EventFeed match={data} />
          <div className="surface-card-strong p-5">
            <h3 className="text-lg font-extrabold text-flame-900">Scorers & Match Notes</h3>
            <div className="mt-5 grid gap-3">
              {data.scorers.map((scorer) => (
                <div key={scorer.id} className="rounded-2xl bg-white/85 px-4 py-3">
                  <p className="font-bold text-flame-900">
                    {scorer.player?.name} - {scorer.teamId === data.homeTeamId ? data.homeTeam.name : data.awayTeam.name}
                  </p>
                  <p className="text-sm text-stone-600">
                    {scorer.minute}' {scorer.assistPlayer ? `- Assist ${scorer.assistPlayer.name}` : ""}
                  </p>
                </div>
              ))}
              {data.substitutionsDetailed.length ? (
                <div className="rounded-2xl bg-orange-50 px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-900/60">Substitutions</p>
                  <div className="mt-3 space-y-2">
                    {data.substitutionsDetailed.map((substitution) => (
                      <p key={substitution.id} className="text-sm text-stone-700">
                        {substitution.minute}' {substitution.playerOut.name} off, {substitution.playerIn.name} on
                      </p>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <LineupPanel
          title={`${data.homeTeam.name} Lineup`}
          starters={data.lineupsDetailed.home.starters}
          bench={data.lineupsDetailed.home.bench}
        />
        <LineupPanel
          title={`${data.awayTeam.name} Lineup`}
          starters={data.lineupsDetailed.away.starters}
          bench={data.lineupsDetailed.away.bench}
        />
      </div>

      <div className="surface-card-strong p-5">
        <SectionHeader eyebrow="More" title="Continue Exploring" description="Jump straight to the teams involved in this fixture." />
        <div className="mt-5 flex flex-wrap gap-3">
          <LinkButton to={`/teams/${data.homeTeamId}`}>{data.homeTeam.name}</LinkButton>
          <LinkButton kind="secondary" to={`/teams/${data.awayTeamId}`}>
            {data.awayTeam.name}
          </LinkButton>
        </div>
        <p className="mt-4 text-sm text-stone-600">
          {compactDateFormatter.format(new Date(data.kickoff))} - Venue {data.venue} - Referee {data.referee?.name ?? "TBC"}
        </p>
      </div>
    </div>
  );
}
