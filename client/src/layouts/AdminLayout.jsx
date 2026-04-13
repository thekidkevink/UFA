import { NavLink, Outlet } from "react-router-dom";

const adminLinks = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/teams", label: "Teams" },
  { to: "/admin/players", label: "Players" },
  { to: "/admin/referees", label: "Referees" },
  { to: "/admin/matches", label: "Matches" }
];

export default function AdminLayout({ user, onLogout }) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fff7f0_0%,#ffefe5_100%)]">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-6">
        <aside className="surface-card p-6">
          <div className="rounded-[24px] bg-flame-900 p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-200">Admin View</p>
            <h1 className="mt-2 font-display text-4xl uppercase tracking-[0.08em]">UFA Control</h1>
            <p className="mt-3 text-sm text-orange-100">Fast league operations for fixtures, squads, referees, and results.</p>
          </div>

          <div className="mt-6 rounded-3xl bg-white/90 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-900/55">Logged in as</p>
            <p className="mt-2 font-bold text-flame-900">{user?.name}</p>
            <p className="text-sm text-stone-600">{user?.email}</p>
          </div>

          <nav className="mt-6 grid gap-2">
            {adminLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive ? "bg-white text-flame-900 shadow-sm" : "text-stone-700 hover:bg-white/80"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button className="secondary-button mt-6 w-full" onClick={onLogout} type="button">
            Log out
          </button>
        </aside>

        <main className="space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
