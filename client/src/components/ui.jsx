import { Link } from "react-router-dom";

export function cx(...values) {
  return values.filter(Boolean).join(" ");
}

export function PageHero({ eyebrow, title, description, actions, compact = false }) {
  return (
    <section
      className={cx(
        "surface-card relative overflow-hidden px-6 py-8 sm:px-8",
        compact ? "min-h-[220px]" : "min-h-[300px]"
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,157,0,0.3),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(217,62,16,0.26),transparent_35%)]" />
      <div className="relative z-10 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.35em] text-amber-900/70">{eyebrow}</p>
        <h1 className="mt-4 font-display text-5xl uppercase tracking-[0.04em] text-flame-900 sm:text-7xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-700 sm:text-base">{description}</p>
        {actions ? <div className="mt-6 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}

export function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-900/60">{eyebrow}</p> : null}
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-flame-900">{title}</h2>
        {description ? <p className="mt-2 max-w-2xl text-sm text-stone-600">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatTile({ label, value, meta }) {
  return (
    <div className="surface-card-strong p-5">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-900/55">{label}</p>
      <p className="mt-3 text-3xl font-extrabold text-flame-900">{value}</p>
      {meta ? <p className="mt-2 text-sm text-stone-600">{meta}</p> : null}
    </div>
  );
}

export function SearchField({ value, onChange, placeholder = "Search..." }) {
  return (
    <input
      className="text-input"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
    />
  );
}

export function StatusPill({ status }) {
  const styles =
    status === "completed"
      ? "bg-emerald-100 text-emerald-700"
      : status === "live"
        ? "bg-red-100 text-red-700"
        : "bg-amber-100 text-amber-700";

  return <span className={cx("rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]", styles)}>{status}</span>;
}

export function LoadingState({ label = "Loading..." }) {
  return <div className="surface-card-strong p-10 text-center text-sm text-stone-600">{label}</div>;
}

export function ErrorState({ message }) {
  return <div className="surface-card-strong p-10 text-center text-sm font-semibold text-red-700">{message}</div>;
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="surface-card-strong p-10 text-center">
      <p className="text-lg font-bold text-flame-900">{title}</p>
      <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export function LinkButton({ to, children, kind = "primary" }) {
  return (
    <Link className={kind === "primary" ? "primary-button" : "secondary-button"} to={to}>
      {children}
    </Link>
  );
}

