import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { demoLeagueState } from "./data/demoLeague.js";
import { authenticateAdmin, requireAuth } from "./lib/auth.js";
import { createLeagueStore } from "./lib/leagueService.js";

const app = express();
const store = createLeagueStore(demoLeagueState);
const port = Number(process.env.PORT) || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientBuildPath = path.resolve(__dirname, "../dist/client");

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const handleError = (response, error) => {
  response.status(400).json({ message: error.message || "Something went wrong." });
};

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/auth/login", (request, response) => {
  const session = authenticateAdmin(request.body.email, request.body.password);
  if (!session) {
    response.status(401).json({ message: "Invalid credentials." });
    return;
  }
  response.json(session);
});

app.get("/api/overview", (_request, response) => response.json(store.getOverview()));
app.get("/api/standings", (_request, response) => response.json(store.getStandings()));
app.get("/api/fixtures", (request, response) => response.json(store.getMatches({ status: "upcoming", search: request.query.q })));
app.get("/api/results", (request, response) => response.json(store.getMatches({ status: "completed", search: request.query.q })));
app.get("/api/matches", (request, response) => response.json(store.getMatches({ search: request.query.q })));
app.get("/api/teams", (_request, response) => response.json(store.getTeams()));
app.get("/api/players", (request, response) => response.json(store.getPlayers(request.query.q ?? "")));
app.get("/api/leaderboards", (_request, response) => response.json(store.getLeaderboards()));

app.get("/api/matches/:matchId", (request, response) => {
  const match = store.getMatchById(request.params.matchId);
  if (!match) {
    response.status(404).json({ message: "Match not found." });
    return;
  }
  response.json(match);
});

app.get("/api/teams/:teamId", (request, response) => {
  const team = store.getTeamById(request.params.teamId);
  if (!team) {
    response.status(404).json({ message: "Team not found." });
    return;
  }
  response.json(team);
});

app.get("/api/players/:playerId", (request, response) => {
  const player = store.getPlayerById(request.params.playerId);
  if (!player) {
    response.status(404).json({ message: "Player not found." });
    return;
  }
  response.json(player);
});

app.get("/api/admin/dashboard", requireAuth, (_request, response) => response.json(store.getAdminDashboard()));
app.get("/api/admin/lookups", requireAuth, (_request, response) => response.json(store.getAdminLookups()));

app.post("/api/admin/teams", requireAuth, (request, response) => {
  try {
    response.status(201).json(store.createTeam(request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.put("/api/admin/teams/:teamId", requireAuth, (request, response) => {
  try {
    response.json(store.updateTeam(request.params.teamId, request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.delete("/api/admin/teams/:teamId", requireAuth, (request, response) => {
  try {
    store.deleteTeam(request.params.teamId);
    response.status(204).end();
  } catch (error) {
    handleError(response, error);
  }
});

app.post("/api/admin/players", requireAuth, (request, response) => {
  try {
    response.status(201).json(store.createPlayer(request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.put("/api/admin/players/:playerId", requireAuth, (request, response) => {
  try {
    response.json(store.updatePlayer(request.params.playerId, request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.delete("/api/admin/players/:playerId", requireAuth, (request, response) => {
  try {
    store.deletePlayer(request.params.playerId);
    response.status(204).end();
  } catch (error) {
    handleError(response, error);
  }
});

app.post("/api/admin/referees", requireAuth, (request, response) => {
  try {
    response.status(201).json(store.createReferee(request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.put("/api/admin/referees/:refereeId", requireAuth, (request, response) => {
  try {
    response.json(store.updateReferee(request.params.refereeId, request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.delete("/api/admin/referees/:refereeId", requireAuth, (request, response) => {
  try {
    store.deleteReferee(request.params.refereeId);
    response.status(204).end();
  } catch (error) {
    handleError(response, error);
  }
});

app.post("/api/admin/matches", requireAuth, (request, response) => {
  try {
    response.status(201).json(store.createMatch(request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.put("/api/admin/matches/:matchId", requireAuth, (request, response) => {
  try {
    response.json(store.updateMatch(request.params.matchId, request.body));
  } catch (error) {
    handleError(response, error);
  }
});

app.delete("/api/admin/matches/:matchId", requireAuth, (request, response) => {
  try {
    store.deleteMatch(request.params.matchId);
    response.status(204).end();
  } catch (error) {
    handleError(response, error);
  }
});

app.use(express.static(clientBuildPath));

app.get("*", (request, response, next) => {
  if (request.path.startsWith("/api")) {
    next();
    return;
  }
  response.sendFile(path.join(clientBuildPath, "index.html"));
});

app.listen(port, () => {
  console.log(`UFA League Hub running on http://localhost:${port}`);
});
