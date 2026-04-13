import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useMemo, useState } from "react";
import AdminLayout from "./layouts/AdminLayout";
import PublicLayout from "./layouts/PublicLayout";
import {
  AdminDashboardPage,
  AdminLoginPage,
  AdminMatchesPage,
  AdminPlayersPage,
  AdminRefereesPage,
  AdminTeamsPage
} from "./pages/admin/AdminPages";
import {
  FixturesPage,
  HomePage,
  MatchDetailPage,
  PlayerDetailPage,
  PlayersPage,
  ResultsPage,
  StandingsPage,
  StatsPage,
  TeamDetailPage,
  TeamsPage
} from "./pages/public/PublicPages";

function getStoredSession() {
  const raw = localStorage.getItem("ufa-admin-session");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function RequireAdmin({ session }) {
  return session?.token ? <Outlet /> : <Navigate replace to="/admin/login" />;
}

export default function App() {
  const [session, setSession] = useState(() => getStoredSession());

  const authApi = useMemo(
    () => ({
      login: (nextSession) => {
        localStorage.setItem("ufa-admin-session", JSON.stringify(nextSession));
        setSession(nextSession);
      },
      logout: () => {
        localStorage.removeItem("ufa-admin-session");
        setSession(null);
      }
    }),
    []
  );

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="standings" element={<StandingsPage />} />
        <Route path="fixtures" element={<FixturesPage />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="teams/:teamId" element={<TeamDetailPage />} />
        <Route path="players" element={<PlayersPage />} />
        <Route path="players/:playerId" element={<PlayerDetailPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="matches/:matchId" element={<MatchDetailPage />} />
      </Route>

      <Route path="/admin/login" element={session?.token ? <Navigate replace to="/admin" /> : <AdminLoginPage onLogin={authApi.login} />} />

      <Route element={<RequireAdmin session={session} />}>
        <Route path="/admin" element={<AdminLayout user={session?.admin} onLogout={authApi.logout} />}>
          <Route index element={<AdminDashboardPage token={session?.token} />} />
          <Route path="teams" element={<AdminTeamsPage token={session?.token} />} />
          <Route path="players" element={<AdminPlayersPage token={session?.token} />} />
          <Route path="referees" element={<AdminRefereesPage token={session?.token} />} />
          <Route path="matches" element={<AdminMatchesPage token={session?.token} />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}
