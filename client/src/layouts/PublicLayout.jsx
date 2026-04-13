import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/standings", label: "Standings" },
  { to: "/fixtures", label: "Fixtures" },
  { to: "/results", label: "Results" },
  { to: "/teams", label: "Teams" },
  { to: "/players", label: "Players" },
  { to: "/stats", label: "Stats" }
];

export default function PublicLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/50 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <NavLink className="flex items-center gap-3" to="/">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-flame-900 font-display text-2xl text-white">
              UFA
            </div>
            <div>
              <p className="font-display text-2xl uppercase tracking-[0.12em] text-flame-900">League Hub</p>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-900/55">University Football Alliance</p>
            </div>
          </NavLink>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-flame-900 text-white" : "text-stone-700 hover:bg-ember-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink className="primary-button !px-4 !py-2" to="/admin/login">
              Admin
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}

