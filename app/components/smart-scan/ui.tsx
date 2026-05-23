import type { ReactNode } from "react";

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-slate-700/80 bg-slate-900/70 shadow-lg shadow-black/20 backdrop-blur-sm ${className}`}
    >
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-700/60 px-4 py-2.5">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-cyan-400/90">
        {title}
      </h2>
      {action}
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
      {children}
    </span>
  );
}

export function SelectField({
  label,
  options,
}: {
  label: string;
  options: string[];
}) {
  return (
    <label className="flex flex-col gap-1">
      <FieldLabel>{label}</FieldLabel>
      <select
        defaultValue=""
        className="h-9 rounded-lg border border-slate-600 bg-slate-800/90 px-2.5 text-sm text-slate-200 outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40"
      >
        <option value="" disabled>
          —
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-slate-700/40 py-2 last:border-0">
      <FieldLabel>{label}</FieldLabel>
      <span className="font-mono text-sm text-slate-300">{value}</span>
    </div>
  );
}

export function ActionButton({
  children,
  variant = "default",
  className = "",
}: {
  children: ReactNode;
  variant?: "default" | "primary" | "success" | "warning" | "danger";
  className?: string;
}) {
  const variants = {
    default:
      "border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-700",
    primary:
      "border-cyan-600/60 bg-cyan-950/80 text-cyan-100 hover:border-cyan-500 hover:bg-cyan-900/80",
    success:
      "border-emerald-600/60 bg-emerald-950/80 text-emerald-100 hover:border-emerald-500 hover:bg-emerald-900/80",
    warning:
      "border-amber-600/60 bg-amber-950/80 text-amber-100 hover:border-amber-500 hover:bg-amber-900/80",
    danger:
      "border-rose-600/60 bg-rose-950/80 text-rose-100 hover:border-rose-500 hover:bg-rose-900/80",
  };

  return (
    <button
      type="button"
      className={`h-10 rounded-lg border px-3 text-xs font-semibold uppercase tracking-wide transition ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function SearchBar() {
  return (
    <div className="flex items-center gap-2 border-b border-slate-700/60 px-3 py-2">
      <input
        type="text"
        placeholder="Enter text to search..."
        className="h-8 flex-1 rounded-md border border-slate-600 bg-slate-800/80 px-3 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
      />
      <ActionButton className="h-8 min-w-[64px]">Find</ActionButton>
      <ActionButton className="h-8 min-w-[64px]">Clear</ActionButton>
    </div>
  );
}

export function EmptyTable({
  columns,
  rows = 8,
}: {
  columns: string[];
  rows?: number;
}) {
  return (
    <div className="overflow-auto">
      <table className="w-full min-w-[480px] border-collapse text-left text-xs">
        <thead className="sticky top-0 z-10 bg-slate-800/95">
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                className="whitespace-nowrap border-b border-slate-600 px-3 py-2.5 font-semibold uppercase tracking-wide text-slate-400"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr
              key={i}
              className="border-b border-slate-800/80 odd:bg-slate-900/30 even:bg-slate-950/20"
            >
              {columns.map((col) => (
                <td key={col} className="px-3 py-2.5">
                  <span className="inline-block h-3 w-full max-w-[120px] rounded bg-slate-700/30" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
