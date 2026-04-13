import { Link } from "react-router-dom";
import { StatusPill } from "./ui";

const dateFormatter = new Intl.DateTimeFormat("en", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit"
});

function formatKickoff(kickoff) {
  return dateFormatter.format(new Date(kickoff));
}

export function MatchCard({ match }) {
  return (
    <Link
      to={`/matches/${match.id}`}
      className="surface-card-strong block p-5 transition hover:-translate-y-1 hover:border-ember-300"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-900/55">Matchday {match.matchday}</p>
          <p className="mt-2 text-sm text-stone-600">{formatKickoff(match.kickoff)} - {match.venue}</p>
        </div>
        <StatusPill status={match.status} />
      </div>
      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-900/60">{match.homeTeam.shortName}</p>
          <p className="text-lg font-extrabold text-flame-900">{match.homeTeam.name}</p>
        </div>
        <div className="rounded-2xl bg-flame-900 px-4 py-3 text-center text-white">
          {match.status === "completed" ? (
            <p className="text-2xl font-extrabold">
              {match.score.home} - {match.score.away}
            </p>
          ) : (
            <p className="text-xs font-bold uppercase tracking-[0.2em]">vs</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-900/60">{match.awayTeam.shortName}</p>
          <p className="text-lg font-extrabold text-flame-900">{match.awayTeam.name}</p>
        </div>
      </div>
    </Link>
  );
}

export function StandingsTable({ rows }) {
  return (
    <div className="surface-card-strong overflow-x-auto p-4">
      <table className="data-table min-w-[760px]">
        <thead>
          <tr>
            <th>#</th>
            <th>Club</th>
            <th>P</th>
            <th>W</th>
            <th>D</th>
            <th>L</th>
            <th>GF</th>
            <th>GA</th>
            <th>GD</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.teamId}>
              <td className="font-extrabold text-flame-900">{row.position}</td>
              <td>
                <Link className="font-bold text-flame-900 hover:text-ember-700" to={`/teams/${row.teamId}`}>
                  {row.team.name}
                </Link>
              </td>
              <td>{row.played}</td>
              <td>{row.wins}</td>
              <td>{row.draws}</td>
              <td>{row.losses}</td>
              <td>{row.goalsFor}</td>
              <td>{row.goalsAgainst}</td>
              <td>{row.goalDifference}</td>
              <td className="font-extrabold text-ember-700">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LeaderboardTable({ title, rows, statKey, statLabel }) {
  return (
    <div className="surface-card-strong p-5">
      <h3 className="text-lg font-extrabold text-flame-900">{title}</h3>
      <div className="mt-5 space-y-3">
        {rows.map((row, index) => (
          <div key={row.playerId} className="flex items-center justify-between rounded-2xl bg-white/90 px-4 py-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-900/50">#{index + 1}</p>
              <Link className="font-bold text-flame-900 hover:text-ember-700" to={`/players/${row.playerId}`}>
                {row.player.name}
              </Link>
              <p className="text-xs text-stone-600">{row.team?.name}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-ember-700">{row[statKey]}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-900/50">{statLabel}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventFeed({ match }) {
  return (
    <div className="surface-card-strong p-5">
      <h3 className="text-lg font-extrabold text-flame-900">Match Events</h3>
      <div className="mt-5 space-y-3">
        {match.eventFeed.map((event) => (
          <div key={event.id} className="flex items-center justify-between rounded-2xl bg-white/85 px-4 py-3">
            <div>
              <p className="font-bold text-flame-900">
                {event.player?.name ?? "Unknown"} - {event.teamId === match.homeTeamId ? match.homeTeam.shortName : match.awayTeam.shortName}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">
                {event.type.replace("_", " ")}
                {event.assistPlayer ? ` - Assist ${event.assistPlayer.name}` : ""}
              </p>
            </div>
            <span className="rounded-full bg-ember-50 px-3 py-1 text-xs font-bold text-ember-700">{event.minute}'</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LineupPanel({ title, starters, bench }) {
  return (
    <div className="surface-card-strong p-5">
      <h3 className="text-lg font-extrabold text-flame-900">{title}</h3>
      <div className="mt-4 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-900/55">Starting XI</p>
          <div className="mt-3 grid gap-2">
            {starters.map((player) => (
              <div key={player.id} className="rounded-2xl bg-white/85 px-4 py-3">
                <p className="font-bold text-flame-900">{player.name}</p>
                <p className="text-xs text-stone-600">
                  #{player.jerseyNumber} - {player.position}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-900/55">Substitutes</p>
          <div className="mt-3 grid gap-2">
            {bench.map((player) => (
              <div key={player.id} className="rounded-2xl bg-white/85 px-4 py-3">
                <p className="font-bold text-flame-900">{player.name}</p>
                <p className="text-xs text-stone-600">
                  #{player.jerseyNumber} - {player.position}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
