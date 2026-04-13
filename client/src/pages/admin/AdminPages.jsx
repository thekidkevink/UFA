import { useEffect, useMemo, useState } from "react";
import { authFetch, loginAdmin } from "../../api";
import { MatchCard } from "../../components/league";
import {
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  PageHero,
  SearchField,
  SectionHeader,
  StatTile
} from "../../components/ui";

const defaultTeamForm = {
  name: "",
  shortName: "",
  faculty: "",
  coach: "",
  venue: "",
  founded: "2026",
  description: "",
  captainId: "",
  colors: { primary: "#bb260b", secondary: "#ff9d00" }
};

const defaultPlayerForm = {
  name: "",
  teamId: "",
  jerseyNumber: "",
  position: "CM",
  nationality: "Namibia",
  bio: ""
};

const defaultRefereeForm = {
  name: "",
  experience: "University Elite",
  hometown: "Windhoek"
};

const emptyMatchForm = {
  id: null,
  matchday: 1,
  kickoff: "",
  venue: "",
  homeTeamId: "",
  awayTeamId: "",
  refereeId: "",
  status: "upcoming",
  lineups: {
    home: { starters: [], bench: [] },
    away: { starters: [], bench: [] }
  },
  substitutions: [],
  events: []
};

function useProtectedResource(path, token) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    authFetch(path, token)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [path, token]);

  return { data, loading, error, refresh: load };
}

function InlineNotice({ tone = "success", message }) {
  if (!message) return null;
  const style = tone === "error" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700";
  return <div className={`rounded-2xl px-4 py-3 text-sm font-semibold ${style}`}>{message}</div>;
}

function Panel({ children, className = "" }) {
  return <div className={`surface-card p-5 ${className}`}>{children}</div>;
}

function teamName(teams, teamId) {
  return teams.find((team) => team.id === teamId)?.name ?? "Unknown team";
}

function playersForTeam(players, teamId) {
  return players.filter((player) => player.teamId === teamId);
}

function uniquePush(values, nextValue) {
  if (!nextValue || values.includes(nextValue)) return values;
  return [...values, nextValue];
}

function matchToForm(match) {
  const assistMap = Object.fromEntries(
    (match.events ?? []).filter((event) => event.type === "assist" && event.linkedGoalId).map((event) => [event.linkedGoalId, event])
  );

  return {
    id: match.id,
    matchday: match.matchday,
    kickoff: match.kickoff.slice(0, 16),
    venue: match.venue,
    homeTeamId: match.homeTeamId,
    awayTeamId: match.awayTeamId,
    refereeId: match.refereeId ?? "",
    status: match.status,
    lineups: match.lineups,
    substitutions: match.substitutions ?? [],
    events: (match.events ?? [])
      .filter((event) => event.type !== "assist")
      .map((event) => ({
        type: event.type,
        teamId: event.teamId,
        playerId: event.playerId,
        minute: event.minute,
        assistPlayerId: event.type === "goal" ? assistMap[event.id]?.playerId ?? "" : ""
      }))
  };
}

function PlayerBucketEditor({ label, options, selectedValues, onAdd, onRemove }) {
  const [selection, setSelection] = useState("");

  return (
    <div className="rounded-3xl bg-white/85 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-flame-900">{label}</p>
        <span className="rounded-full bg-ember-50 px-3 py-1 text-xs font-bold text-ember-700">{selectedValues.length}</span>
      </div>
      <div className="mt-3 flex gap-2">
        <select className="select-input" value={selection} onChange={(event) => setSelection(event.target.value)}>
          <option value="">Select player</option>
          {options.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name} - #{player.jerseyNumber} - {player.position}
            </option>
          ))}
        </select>
        <button
          className="primary-button shrink-0 !px-4 !py-3"
          type="button"
          onClick={() => {
            onAdd(selection);
            setSelection("");
          }}
        >
          Add
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {selectedValues.map((playerId) => {
          const player = options.find((option) => option.id === playerId);
          if (!player) return null;
          return (
            <button
              key={player.id}
              className="rounded-full bg-flame-900 px-3 py-2 text-xs font-bold text-white"
              type="button"
              onClick={() => onRemove(player.id)}
            >
              {player.name} x
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EventBuilder({ teams, players, rows, onAdd, onRemove }) {
  const [draft, setDraft] = useState({
    type: "goal",
    teamId: "",
    playerId: "",
    minute: "",
    assistPlayerId: ""
  });

  const playerOptions = draft.teamId ? playersForTeam(players, draft.teamId) : [];

  return (
    <div className="rounded-3xl bg-white/85 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-flame-900">Match Events</p>
        <div className="flex gap-2">
          {["goal", "yellow_card", "red_card"].map((type) => (
            <button
              key={type}
              className={`rounded-full px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] ${
                draft.type === type ? "bg-flame-900 text-white" : "bg-orange-50 text-amber-900"
              }`}
              type="button"
              onClick={() => setDraft((current) => ({ ...current, type }))}
            >
              {type.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <select
          className="select-input"
          value={draft.teamId}
          onChange={(event) => setDraft({ ...draft, teamId: event.target.value, playerId: "", assistPlayerId: "" })}
        >
          <option value="">Team</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        <select
          className="select-input"
          value={draft.playerId}
          onChange={(event) => setDraft({ ...draft, playerId: event.target.value })}
        >
          <option value="">Player</option>
          {playerOptions.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
        <input
          className="text-input"
          placeholder="Minute"
          type="number"
          value={draft.minute}
          onChange={(event) => setDraft({ ...draft, minute: event.target.value })}
        />
        {draft.type === "goal" ? (
          <select
            className="select-input"
            value={draft.assistPlayerId}
            onChange={(event) => setDraft({ ...draft, assistPlayerId: event.target.value })}
          >
            <option value="">Assist (optional)</option>
            {playerOptions.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
        ) : (
          <button
            className="primary-button !px-4 !py-3"
            type="button"
            onClick={() => {
              onAdd(draft);
              setDraft((current) => ({ ...current, playerId: "", minute: "", assistPlayerId: "" }));
            }}
          >
            Add Event
          </button>
        )}
      </div>

      {draft.type === "goal" ? (
        <button
          className="primary-button mt-3 !px-4 !py-3"
          type="button"
          onClick={() => {
            onAdd(draft);
            setDraft((current) => ({ ...current, playerId: "", minute: "", assistPlayerId: "" }));
          }}
        >
          Add Goal
        </button>
      ) : null}

      <div className="mt-4 space-y-2">
        {rows.map((row, index) => {
          const team = teams.find((entry) => entry.id === row.teamId);
          const player = players.find((entry) => entry.id === row.playerId);
          const assist = players.find((entry) => entry.id === row.assistPlayerId);
          return (
            <div key={`${row.type}-${row.playerId}-${row.minute}-${index}`} className="flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-3">
              <div>
                <p className="font-bold text-flame-900">
                  {row.type.replace("_", " ")} - {player?.name ?? "Unknown"} - {team?.shortName ?? "TBD"}
                </p>
                <p className="text-sm text-stone-600">
                  {row.minute}' {assist ? `- Assist ${assist.name}` : ""}
                </p>
              </div>
              <button className="danger-button" type="button" onClick={() => onRemove(index)}>
                Remove
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubstitutionBuilder({ teams, players, rows, onAdd, onRemove }) {
  const [draft, setDraft] = useState({ teamId: "", playerOutId: "", playerInId: "", minute: "" });
  const options = draft.teamId ? playersForTeam(players, draft.teamId) : [];

  return (
    <div className="rounded-3xl bg-white/85 p-4">
      <p className="text-sm font-bold text-flame-900">Substitutions</p>
      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <select
          className="select-input"
          value={draft.teamId}
          onChange={(event) => setDraft({ teamId: event.target.value, playerOutId: "", playerInId: "", minute: draft.minute })}
        >
          <option value="">Team</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        <select
          className="select-input"
          value={draft.playerOutId}
          onChange={(event) => setDraft({ ...draft, playerOutId: event.target.value })}
        >
          <option value="">Player out</option>
          {options.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
        <select
          className="select-input"
          value={draft.playerInId}
          onChange={(event) => setDraft({ ...draft, playerInId: event.target.value })}
        >
          <option value="">Player in</option>
          {options.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
        <input
          className="text-input"
          placeholder="Minute"
          type="number"
          value={draft.minute}
          onChange={(event) => setDraft({ ...draft, minute: event.target.value })}
        />
      </div>
      <button
        className="primary-button mt-3 !px-4 !py-3"
        type="button"
        onClick={() => {
          onAdd(draft);
          setDraft({ teamId: draft.teamId, playerOutId: "", playerInId: "", minute: "" });
        }}
      >
        Add Substitution
      </button>

      <div className="mt-4 space-y-2">
        {rows.map((row, index) => {
          const playerOut = players.find((entry) => entry.id === row.playerOutId);
          const playerIn = players.find((entry) => entry.id === row.playerInId);
          return (
            <div key={`${row.playerOutId}-${row.playerInId}-${row.minute}-${index}`} className="flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-3">
              <div>
                <p className="font-bold text-flame-900">
                  {teamName(teams, row.teamId)} - {row.minute}'
                </p>
                <p className="text-sm text-stone-600">
                  {playerOut?.name ?? "Unknown"} off, {playerIn?.name ?? "Unknown"} on
                </p>
              </div>
              <button className="danger-button" type="button" onClick={() => onRemove(index)}>
                Remove
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminLoginPage({ onLogin }) {
  const [form, setForm] = useState({ email: "admin@ufa.local", password: "admin123" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const session = await loginAdmin(form.email, form.password);
      onLogin(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr]">
      <PageHero
        eyebrow="Secure Access"
        title="Admin Login"
        description="A practical control center for league staff, with quick access to teams, players, referees, match events, and automatic standings updates."
      />

      <Panel className="surface-card-strong p-8">
        <h2 className="text-2xl font-extrabold text-flame-900">League staff sign in</h2>
        <p className="mt-2 text-sm text-stone-600">Demo credentials are prefilled so the MVP is usable immediately.</p>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <Field label="Email">
            <input className="text-input" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} type="email" />
          </Field>
          <Field label="Password">
            <input className="text-input" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} type="password" />
          </Field>
          <InlineNotice tone="error" message={error} />
          <button className="primary-button w-full" disabled={loading} type="submit">
            {loading ? "Signing in..." : "Enter admin dashboard"}
          </button>
        </form>
      </Panel>
    </div>
  );
}

export function AdminDashboardPage({ token }) {
  const { data, loading, error } = useProtectedResource("/api/admin/dashboard", token);
  if (loading) return <LoadingState label="Loading admin dashboard..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow="Admin Home"
        title="Dashboard"
        description="A quick pulse check for the league with direct visibility into teams, players, referees, pending fixtures, and the current table leader."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Teams" value={data.counts.teams} />
        <StatTile label="Players" value={data.counts.players} />
        <StatTile label="Referees" value={data.counts.referees} />
        <StatTile label="Matches" value={data.counts.matches} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel>
          <SectionHeader eyebrow="Current Leader" title={data.leader?.team.name ?? "No leader yet"} description={`${data.leader?.points ?? 0} points and ${data.leader?.goalDifference ?? 0} goal difference.`} />
        </Panel>
        <Panel>
          <SectionHeader eyebrow="Quick Actions" title="Recommended next steps" description="Create a fixture, finalize a result, or refresh team squads before the next round." />
        </Panel>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-4">
          <SectionHeader eyebrow="Pending" title="Upcoming Fixtures" description="Matches waiting for final confirmation or result entry." />
          {data.pendingMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
        <div className="space-y-4">
          <SectionHeader eyebrow="Recent" title="Latest Results" description="Recently completed fixtures from the competition." />
          {data.recentResults.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminTeamsPage({ token }) {
  const { data, loading, error, refresh } = useProtectedResource("/api/admin/lookups", token);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(defaultTeamForm);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState("success");
  const [search, setSearch] = useState("");

  const teams = data?.teams ?? [];
  const players = data?.players ?? [];
  const filtered = useMemo(
    () => teams.filter((team) => `${team.name} ${team.faculty}`.toLowerCase().includes(search.toLowerCase())),
    [teams, search]
  );

  const editingTeam = teams.find((team) => team.id === selectedId);
  const teamPlayers = selectedId ? playersForTeam(players, selectedId) : [];

  useEffect(() => {
    if (!editingTeam) return;
    setForm({
      name: editingTeam.name,
      shortName: editingTeam.shortName,
      faculty: editingTeam.faculty,
      coach: editingTeam.coach,
      venue: editingTeam.venue,
      founded: String(editingTeam.founded),
      description: editingTeam.description,
      captainId: editingTeam.captainId ?? "",
      colors: editingTeam.colors ?? { primary: "#bb260b", secondary: "#ff9d00" }
    });
  }, [selectedId, editingTeam?.id]);

  if (loading) return <LoadingState label="Loading team manager..." />;
  if (error) return <ErrorState message={error} />;

  const reset = () => {
    setSelectedId(null);
    setForm(defaultTeamForm);
  };

  const save = async () => {
    try {
      const path = selectedId ? `/api/admin/teams/${selectedId}` : "/api/admin/teams";
      await authFetch(path, token, {
        method: selectedId ? "PUT" : "POST",
        body: JSON.stringify(form)
      });
      setMessage(selectedId ? "Team updated successfully." : "Team created successfully.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  const remove = async () => {
    if (!selectedId) return;
    try {
      await authFetch(`/api/admin/teams/${selectedId}`, token, { method: "DELETE" });
      setMessage("Team deleted.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Panel>
        <SectionHeader eyebrow="Teams" title="Manage Clubs" description="Create, edit, or remove teams and keep leadership information current." />
        <div className="mt-4">
          <SearchField value={search} onChange={setSearch} placeholder="Search teams" />
        </div>
        <div className="mt-4 space-y-3">
          {filtered.map((team) => (
            <button
              key={team.id}
              className={`w-full rounded-2xl px-4 py-4 text-left ${selectedId === team.id ? "bg-flame-900 text-white" : "bg-white/90 text-flame-900"}`}
              type="button"
              onClick={() => setSelectedId(team.id)}
            >
              <p className="font-bold">{team.name}</p>
              <p className={`text-sm ${selectedId === team.id ? "text-orange-100" : "text-stone-600"}`}>{team.faculty}</p>
            </button>
          ))}
        </div>
      </Panel>

      <Panel>
        <SectionHeader eyebrow={selectedId ? "Edit Team" : "New Team"} title={selectedId ? editingTeam?.name ?? "Edit Team" : "Create Team"} description="Use clear, structured team records with colors, venue, and captain assignment." />
        <div className="mt-4 space-y-4">
          <InlineNotice tone={messageTone} message={message} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Team Name">
              <input className="text-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label="Short Code">
              <input className="text-input" maxLength={4} value={form.shortName} onChange={(event) => setForm({ ...form, shortName: event.target.value.toUpperCase() })} />
            </Field>
            <Field label="Faculty">
              <input className="text-input" value={form.faculty} onChange={(event) => setForm({ ...form, faculty: event.target.value })} />
            </Field>
            <Field label="Coach">
              <input className="text-input" value={form.coach} onChange={(event) => setForm({ ...form, coach: event.target.value })} />
            </Field>
            <Field label="Venue">
              <input className="text-input" value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} />
            </Field>
            <Field label="Founded">
              <input className="text-input" type="number" value={form.founded} onChange={(event) => setForm({ ...form, founded: event.target.value })} />
            </Field>
            <Field label="Primary Color">
              <input className="h-12 w-full rounded-2xl border bg-white px-2" type="color" value={form.colors.primary} onChange={(event) => setForm({ ...form, colors: { ...form.colors, primary: event.target.value } })} />
            </Field>
            <Field label="Secondary Color">
              <input className="h-12 w-full rounded-2xl border bg-white px-2" type="color" value={form.colors.secondary} onChange={(event) => setForm({ ...form, colors: { ...form.colors, secondary: event.target.value } })} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Captain">
                <select className="select-input" value={form.captainId} onChange={(event) => setForm({ ...form, captainId: event.target.value })}>
                  <option value="">Select captain</option>
                  {teamPlayers.map((player) => (
                    <option key={player.id} value={player.id}>
                      {player.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea className="text-area min-h-[120px]" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </Field>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="primary-button" type="button" onClick={save}>Save Team</button>
            <button className="secondary-button" type="button" onClick={reset}>Clear</button>
            {selectedId ? <button className="danger-button" type="button" onClick={remove}>Delete Team</button> : null}
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function AdminPlayersPage({ token }) {
  const { data, loading, error, refresh } = useProtectedResource("/api/admin/lookups", token);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(defaultPlayerForm);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState("success");
  const [search, setSearch] = useState("");

  const players = data?.players ?? [];
  const teams = data?.teams ?? [];
  const filtered = useMemo(
    () => players.filter((player) => `${player.name} ${teamName(teams, player.teamId)}`.toLowerCase().includes(search.toLowerCase())),
    [players, teams, search]
  );

  const editingPlayer = players.find((player) => player.id === selectedId);

  useEffect(() => {
    if (!editingPlayer) return;
    setForm({
      name: editingPlayer.name,
      teamId: editingPlayer.teamId,
      jerseyNumber: String(editingPlayer.jerseyNumber),
      position: editingPlayer.position,
      nationality: editingPlayer.nationality,
      bio: editingPlayer.bio
    });
  }, [selectedId, editingPlayer?.id]);

  if (loading) return <LoadingState label="Loading player manager..." />;
  if (error) return <ErrorState message={error} />;

  const reset = () => {
    setSelectedId(null);
    setForm(defaultPlayerForm);
  };

  const save = async () => {
    try {
      const path = selectedId ? `/api/admin/players/${selectedId}` : "/api/admin/players";
      await authFetch(path, token, {
        method: selectedId ? "PUT" : "POST",
        body: JSON.stringify(form)
      });
      setMessage(selectedId ? "Player updated successfully." : "Player created successfully.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  const remove = async () => {
    if (!selectedId) return;
    try {
      await authFetch(`/api/admin/players/${selectedId}`, token, { method: "DELETE" });
      setMessage("Player deleted.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Panel>
        <SectionHeader eyebrow="Squads" title="Manage Players" description="Keep player records clean and linked to the correct team." />
        <div className="mt-4">
          <SearchField value={search} onChange={setSearch} placeholder="Search players" />
        </div>
        <div className="mt-4 space-y-3">
          {filtered.map((player) => (
            <button
              key={player.id}
              className={`w-full rounded-2xl px-4 py-4 text-left ${selectedId === player.id ? "bg-flame-900 text-white" : "bg-white/90 text-flame-900"}`}
              type="button"
              onClick={() => setSelectedId(player.id)}
            >
              <p className="font-bold">{player.name}</p>
              <p className={`text-sm ${selectedId === player.id ? "text-orange-100" : "text-stone-600"}`}>
                {teamName(teams, player.teamId)} - {player.position}
              </p>
            </button>
          ))}
        </div>
      </Panel>

      <Panel>
        <SectionHeader eyebrow={selectedId ? "Edit Player" : "New Player"} title={selectedId ? editingPlayer?.name ?? "Edit Player" : "Create Player"} description="Dropdown-based team assignment keeps squads consistent and avoids free-text mistakes." />
        <div className="mt-4 space-y-4">
          <InlineNotice tone={messageTone} message={message} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Full Name">
              <input className="text-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label="Team">
              <select className="select-input" value={form.teamId} onChange={(event) => setForm({ ...form, teamId: event.target.value })}>
                <option value="">Select team</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Shirt Number">
              <input className="text-input" type="number" value={form.jerseyNumber} onChange={(event) => setForm({ ...form, jerseyNumber: event.target.value })} />
            </Field>
            <Field label="Position">
              <select className="select-input" value={form.position} onChange={(event) => setForm({ ...form, position: event.target.value })}>
                {["GK", "RB", "CB", "LB", "DM", "CM", "AM", "RW", "LW", "ST", "FW"].map((position) => (
                  <option key={position} value={position}>
                    {position}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Nationality">
              <input className="text-input" value={form.nationality} onChange={(event) => setForm({ ...form, nationality: event.target.value })} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Bio">
                <textarea className="text-area min-h-[120px]" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} />
              </Field>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="primary-button" type="button" onClick={save}>Save Player</button>
            <button className="secondary-button" type="button" onClick={reset}>Clear</button>
            {selectedId ? <button className="danger-button" type="button" onClick={remove}>Delete Player</button> : null}
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function AdminRefereesPage({ token }) {
  const { data, loading, error, refresh } = useProtectedResource("/api/admin/lookups", token);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(defaultRefereeForm);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState("success");

  const referees = data?.referees ?? [];
  const editingReferee = referees.find((referee) => referee.id === selectedId);

  useEffect(() => {
    if (!editingReferee) return;
    setForm({
      name: editingReferee.name,
      experience: editingReferee.experience,
      hometown: editingReferee.hometown
    });
  }, [selectedId, editingReferee?.id]);

  if (loading) return <LoadingState label="Loading referee manager..." />;
  if (error) return <ErrorState message={error} />;

  const reset = () => {
    setSelectedId(null);
    setForm(defaultRefereeForm);
  };

  const save = async () => {
    try {
      const path = selectedId ? `/api/admin/referees/${selectedId}` : "/api/admin/referees";
      await authFetch(path, token, {
        method: selectedId ? "PUT" : "POST",
        body: JSON.stringify(form)
      });
      setMessage(selectedId ? "Referee updated successfully." : "Referee created successfully.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  const remove = async () => {
    if (!selectedId) return;
    try {
      await authFetch(`/api/admin/referees/${selectedId}`, token, { method: "DELETE" });
      setMessage("Referee deleted.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Panel>
        <SectionHeader eyebrow="Officials" title="Manage Referees" description="Keep assigned officials available for match scheduling." />
        <div className="mt-4 space-y-3">
          {referees.map((referee) => (
            <button
              key={referee.id}
              className={`w-full rounded-2xl px-4 py-4 text-left ${selectedId === referee.id ? "bg-flame-900 text-white" : "bg-white/90 text-flame-900"}`}
              type="button"
              onClick={() => setSelectedId(referee.id)}
            >
              <p className="font-bold">{referee.name}</p>
              <p className={`text-sm ${selectedId === referee.id ? "text-orange-100" : "text-stone-600"}`}>
                {referee.experience} - {referee.hometown}
              </p>
            </button>
          ))}
        </div>
      </Panel>

      <Panel>
        <SectionHeader eyebrow={selectedId ? "Edit Referee" : "New Referee"} title={selectedId ? editingReferee?.name ?? "Edit Referee" : "Create Referee"} description="Clear official profiles make fixture assignment faster and more reliable." />
        <div className="mt-4 space-y-4">
          <InlineNotice tone={messageTone} message={message} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name">
              <input className="text-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label="Experience">
              <input className="text-input" value={form.experience} onChange={(event) => setForm({ ...form, experience: event.target.value })} />
            </Field>
            <Field label="Hometown">
              <input className="text-input" value={form.hometown} onChange={(event) => setForm({ ...form, hometown: event.target.value })} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="primary-button" type="button" onClick={save}>Save Referee</button>
            <button className="secondary-button" type="button" onClick={reset}>Clear</button>
            {selectedId ? <button className="danger-button" type="button" onClick={remove}>Delete Referee</button> : null}
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function AdminMatchesPage({ token }) {
  const { data, loading, error, refresh } = useProtectedResource("/api/admin/lookups", token);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(emptyMatchForm);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState("success");
  const [search, setSearch] = useState("");

  const teams = data?.teams ?? [];
  const players = data?.players ?? [];
  const referees = data?.referees ?? [];
  const matches = data?.matches ?? [];

  const filteredMatches = useMemo(
    () =>
      matches.filter((match) =>
        `${match.homeTeam.name} ${match.awayTeam.name} ${match.venue}`.toLowerCase().includes(search.toLowerCase())
      ),
    [matches, search]
  );

  useEffect(() => {
    if (!selectedId) return;
    const match = matches.find((entry) => entry.id === selectedId);
    if (match) setForm(matchToForm(match));
  }, [selectedId, matches]);

  if (loading) return <LoadingState label="Loading match manager..." />;
  if (error) return <ErrorState message={error} />;

  const homeOptions = form.homeTeamId ? playersForTeam(players, form.homeTeamId) : [];
  const awayOptions = form.awayTeamId ? playersForTeam(players, form.awayTeamId) : [];

  const updateBucket = (side, bucket, nextValues) => {
    setForm({
      ...form,
      lineups: {
        ...form.lineups,
        [side]: {
          ...form.lineups[side],
          [bucket]: nextValues
        }
      }
    });
  };

  const addPlayerToBucket = (side, bucket, playerId) => {
    const values = form.lineups[side][bucket];
    updateBucket(side, bucket, uniquePush(values, playerId));
  };

  const removePlayerFromBucket = (side, bucket, playerId) => {
    updateBucket(side, bucket, form.lineups[side][bucket].filter((value) => value !== playerId));
  };

  const reset = () => {
    setSelectedId(null);
    setForm(emptyMatchForm);
  };

  const save = async () => {
    try {
      if (!form.homeTeamId || !form.awayTeamId) {
        throw new Error("Select both teams before saving.");
      }
      if (form.homeTeamId === form.awayTeamId) {
        throw new Error("A team cannot play against itself.");
      }

      const payload = {
        ...form,
        kickoff: form.kickoff ? new Date(form.kickoff).toISOString() : new Date().toISOString()
      };

      const path = selectedId ? `/api/admin/matches/${selectedId}` : "/api/admin/matches";
      await authFetch(path, token, {
        method: selectedId ? "PUT" : "POST",
        body: JSON.stringify(payload)
      });
      setMessage(selectedId ? "Match saved and standings refreshed." : "Match created successfully.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  const remove = async () => {
    if (!selectedId) return;
    try {
      await authFetch(`/api/admin/matches/${selectedId}`, token, { method: "DELETE" });
      setMessage("Match deleted.");
      setMessageTone("success");
      reset();
      refresh();
    } catch (err) {
      setMessage(err.message);
      setMessageTone("error");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
      <Panel>
        <SectionHeader eyebrow="Fixtures & Results" title="Match List" description="Pick a match to edit or create a fresh fixture from scratch." />
        <div className="mt-4">
          <SearchField value={search} onChange={setSearch} placeholder="Search by teams or venue" />
        </div>
        <div className="mt-4 space-y-4">
          {filteredMatches.length ? (
            filteredMatches.map((match) => (
              <button
                key={match.id}
                className="block w-full text-left"
                type="button"
                onClick={() => setSelectedId(match.id)}
              >
                <div className={selectedId === match.id ? "rounded-[30px] ring-2 ring-ember-500" : ""}>
                  <MatchCard match={match} />
                </div>
              </button>
            ))
          ) : (
            <EmptyState title="No matches found" description="Try a different search or create a new fixture." />
          )}
        </div>
      </Panel>

      <Panel className="space-y-6">
        <SectionHeader eyebrow={selectedId ? "Edit Match" : "New Match"} title={selectedId ? `Update ${selectedId}` : "Create Fixture"} description="Dropdown-based entry keeps lineups, goals, assists, cards, and referee assignment consistent." />
        <InlineNotice tone={messageTone} message={message} />

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Matchday">
            <input className="text-input" type="number" value={form.matchday} onChange={(event) => setForm({ ...form, matchday: Number(event.target.value) })} />
          </Field>
          <Field label="Kickoff">
            <input className="text-input" type="datetime-local" value={form.kickoff} onChange={(event) => setForm({ ...form, kickoff: event.target.value })} />
          </Field>
          <Field label="Home Team">
            <select className="select-input" value={form.homeTeamId} onChange={(event) => setForm({ ...form, homeTeamId: event.target.value })}>
              <option value="">Select home team</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Away Team">
            <select className="select-input" value={form.awayTeamId} onChange={(event) => setForm({ ...form, awayTeamId: event.target.value })}>
              <option value="">Select away team</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Venue">
            <input className="text-input" value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} />
          </Field>
          <Field label="Referee">
            <select className="select-input" value={form.refereeId} onChange={(event) => setForm({ ...form, refereeId: event.target.value })}>
              <option value="">Select referee</option>
              {referees.map((referee) => (
                <option key={referee.id} value={referee.id}>
                  {referee.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select className="select-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
            </select>
          </Field>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <PlayerBucketEditor
            label="Home Starting XI"
            options={homeOptions}
            selectedValues={form.lineups.home.starters}
            onAdd={(playerId) => addPlayerToBucket("home", "starters", playerId)}
            onRemove={(playerId) => removePlayerFromBucket("home", "starters", playerId)}
          />
          <PlayerBucketEditor
            label="Away Starting XI"
            options={awayOptions}
            selectedValues={form.lineups.away.starters}
            onAdd={(playerId) => addPlayerToBucket("away", "starters", playerId)}
            onRemove={(playerId) => removePlayerFromBucket("away", "starters", playerId)}
          />
          <PlayerBucketEditor
            label="Home Bench"
            options={homeOptions}
            selectedValues={form.lineups.home.bench}
            onAdd={(playerId) => addPlayerToBucket("home", "bench", playerId)}
            onRemove={(playerId) => removePlayerFromBucket("home", "bench", playerId)}
          />
          <PlayerBucketEditor
            label="Away Bench"
            options={awayOptions}
            selectedValues={form.lineups.away.bench}
            onAdd={(playerId) => addPlayerToBucket("away", "bench", playerId)}
            onRemove={(playerId) => removePlayerFromBucket("away", "bench", playerId)}
          />
        </div>

        <EventBuilder
          teams={teams.filter((team) => [form.homeTeamId, form.awayTeamId].includes(team.id))}
          players={players}
          rows={form.events}
          onAdd={(entry) => setForm({ ...form, events: [...form.events, entry] })}
          onRemove={(index) => setForm({ ...form, events: form.events.filter((_, rowIndex) => rowIndex !== index) })}
        />

        <SubstitutionBuilder
          teams={teams.filter((team) => [form.homeTeamId, form.awayTeamId].includes(team.id))}
          players={players}
          rows={form.substitutions}
          onAdd={(entry) => setForm({ ...form, substitutions: [...form.substitutions, entry] })}
          onRemove={(index) =>
            setForm({ ...form, substitutions: form.substitutions.filter((_, rowIndex) => rowIndex !== index) })
          }
        />

        <div className="flex flex-wrap gap-3">
          <button className="primary-button" type="button" onClick={save}>Save Match</button>
          <button className="secondary-button" type="button" onClick={reset}>Clear</button>
          {selectedId ? <button className="danger-button" type="button" onClick={remove}>Delete Match</button> : null}
        </div>
      </Panel>
    </div>
  );
}
