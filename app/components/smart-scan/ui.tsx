import type { ReactNode } from "react";
import type { ScanPoint } from "./types";

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-lg shadow-black/25 backdrop-blur-md ${className}`}
    >
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-700/50 px-4 py-2.5">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-[10px] text-slate-500">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  onClear,
  disabled,
  matchCount,
  totalCount,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  disabled?: boolean;
  matchCount?: number;
  totalCount?: number;
}) {
  const hasFilter = value.trim().length > 0;
  const showCount =
    hasFilter &&
    matchCount != null &&
    totalCount != null &&
    totalCount > 0;

  return (
    <div className="flex shrink-0 flex-col gap-1.5 border-b border-slate-700/50 px-3 py-2">
      <div className="flex items-center gap-2">
        <input
          type="search"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder="ค้นหา QR, สถานะ, วันที่…"
          className="h-8 min-w-0 flex-1 rounded-lg border border-slate-600/80 bg-slate-800/80 px-3 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-45"
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          disabled={disabled || !hasFilter}
          onClick={onClear}
          className="inline-flex h-8 shrink-0 min-w-[52px] items-center justify-center rounded-lg border border-cyan-500/70 bg-cyan-700 px-3 text-xs font-bold tracking-wide text-white shadow-md transition hover:border-cyan-400 hover:bg-cyan-600 disabled:cursor-not-allowed disabled:border-slate-600 disabled:bg-slate-800 disabled:text-slate-300 disabled:opacity-100 disabled:shadow-none"
        >
          ล้าง
        </button>
      </div>
      {showCount ? (
        <p className="text-[10px] text-slate-500">
          แสดง {matchCount!.toLocaleString("th-TH")} จาก{" "}
          {totalCount!.toLocaleString("th-TH")} แถว
        </p>
      ) : null}
    </div>
  );
}

export function ActionButton({
  children,
  variant = "default",
  className = "",
  disabled,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  variant?: "default" | "primary" | "success" | "warning" | "danger" | "ghost";
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  const variants = {
    default:
      "border-slate-600/80 bg-slate-800/90 text-slate-200 hover:border-slate-500 hover:bg-slate-700 disabled:opacity-40",
    primary:
      "border-cyan-500/50 bg-cyan-600/20 text-cyan-100 hover:bg-cyan-600/35 disabled:opacity-40",
    success:
      "border-emerald-500/50 bg-emerald-600/20 text-emerald-100 hover:bg-emerald-600/35 disabled:opacity-40",
    warning:
      "border-amber-500/50 bg-amber-600/20 text-amber-100 hover:bg-amber-600/35 disabled:opacity-40",
    danger:
      "border-rose-500/50 bg-rose-600/20 text-rose-100 hover:bg-rose-600/35 disabled:opacity-40",
    ghost:
      "border-transparent bg-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 disabled:opacity-40",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-lg border px-3 text-xs font-semibold uppercase tracking-wide transition ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function LineSelect({
  value,
  onChange,
  disabled,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  options: string[];
}) {
  return (
    <label className="flex min-w-[140px] flex-col gap-1">
      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
        สายงาน (Line)
      </span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-lg border border-slate-600/80 bg-slate-800/90 px-3 text-sm font-medium text-slate-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">— เลือกสาย —</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ScanPointToggle({
  value,
  onChange,
}: {
  value: ScanPoint;
  onChange: (v: ScanPoint) => void;
}) {
  const points: ScanPoint[] = ["S1", "S2"];
  const labels: Record<ScanPoint, string> = {
    S1: "เริ่มงาน",
    S2: "จบงาน",
  };

  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
        จุดสแกน
      </span>
      <div className="flex gap-2">
        {points.map((point) => {
          const active = value === point;
          return (
            <button
              key={point}
              type="button"
              onClick={() => onChange(point)}
              className={`relative flex h-10 min-w-[88px] flex-col items-center justify-center rounded-lg border px-4 text-sm font-bold transition ${
                active
                  ? "border-emerald-500/60 bg-emerald-600 text-white shadow-lg shadow-emerald-900/40"
                  : "border-slate-600/80 bg-slate-800/80 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              }`}
            >
              <span
                className={`absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black ${
                  active ? "bg-rose-500 text-white" : "bg-slate-600 text-slate-300"
                }`}
              >
                {point}
              </span>
              <span className="text-[10px] font-medium uppercase opacity-90">
                {labels[point]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HeaderActionBar({
  onRefresh,
  onClearSession,
  refreshDisabled = false,
  clearDisabled = false,
  refreshing = false,
}: {
  onRefresh: () => void;
  onClearSession: () => void;
  refreshDisabled?: boolean;
  clearDisabled?: boolean;
  refreshing?: boolean;
}) {
  const btnBase =
    "relative flex h-10 min-w-[110px] flex-col items-center justify-center rounded-lg border px-4 text-sm font-bold transition";

  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
        การดำเนินการ
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={refreshDisabled}
          onClick={onRefresh}
          className={
            btnBase +
            " " +
            (refreshDisabled
              ? "border-slate-700 bg-slate-800/50 text-slate-500"
              : "border-cyan-500/50 bg-cyan-600/25 text-cyan-50 hover:border-cyan-400 hover:bg-cyan-600/40")
          }
        >
          <span
            className={
              "absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black " +
              (refreshDisabled
                ? "bg-slate-600 text-slate-300"
                : "bg-cyan-500 text-white")
            }
            aria-hidden
          >
            {refreshing ? (
              <svg
                className="animate-spin h-3 w-3"
                viewBox="0 0 20 20"
                fill="none"
              >
                <circle
                  className="opacity-30"
                  cx="10"
                  cy="10"
                  r="8"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  d="M18 10a8 8 0 0 1-8 8"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              "↻"
            )}
          </span>

          <span className="text-[10px] font-medium uppercase opacity-90">
            รีเฟรชข้อมูล
          </span>
        </button>

        <button
          type="button"
          disabled={clearDisabled}
          onClick={onClearSession}
          className={
            btnBase +
            " " +
            (clearDisabled
              ? "border-slate-700 bg-slate-800/50 text-slate-500"
              : "border-rose-500/50 bg-rose-600/20 text-rose-50 hover:border-rose-400 hover:bg-rose-600/35")
          }
        >
          <span
            className={
              "absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black " +
              (clearDisabled
                ? "bg-slate-600 text-slate-300"
                : "bg-rose-500 text-white")
            }
            aria-hidden
          >
            ✕
          </span>
          <span className="text-[10px] font-medium uppercase opacity-90 whitespace-nowrap">
            ล้าง Session
          </span>
        </button>
      </div>
    </div>
  );
}

export function ProductChip({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg border border-slate-700/50 bg-slate-800/40 px-3 py-2">
      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </span>
      <span className="truncate font-mono text-sm font-medium text-slate-100">
        {value}
      </span>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: "blue" | "cyan" | "amber" | "emerald";
}) {
  const accents = {
    blue: {
      card: "border-blue-500/45 from-blue-600/95 to-blue-950/95 text-blue-50 shadow-blue-950/50",
      glow: "shadow-[0_0_24px_rgba(37,99,235,0.25)]",
    },
    cyan: {
      card: "border-cyan-500/45 from-cyan-600/95 to-cyan-950/95 text-cyan-50 shadow-cyan-950/50",
      glow: "shadow-[0_0_24px_rgba(6,182,212,0.25)]",
    },
    amber: {
      card: "border-amber-500/45 from-amber-600/95 to-amber-950/95 text-amber-50 shadow-amber-950/50",
      glow: "shadow-[0_0_24px_rgba(245,158,11,0.2)]",
    },
    emerald: {
      card: "border-emerald-500/45 from-emerald-600/95 to-emerald-950/95 text-emerald-50 shadow-emerald-950/50",
      glow: "shadow-[0_0_24px_rgba(16,185,129,0.25)]",
    },
  };

  const style = accents[accent];

  return (
    <div
      className={`flex min-h-[112px] flex-1 flex-col overflow-hidden rounded-xl border bg-linear-to-br shadow-lg ${style.card} ${style.glow}`}
    >
      <span className="bg-black/25 px-3 py-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-white/90">
        {label}
      </span>
      <span className="flex flex-1 items-center justify-center px-2 py-3 font-mono text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
        {value}
      </span>
    </div>
  );
}

export function CounterPill({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "cyan" | "emerald";
}) {
  const colors = {
    cyan: "border-cyan-500/30 bg-cyan-950/50 text-cyan-300",
    emerald:
      "border-emerald-500/30 bg-emerald-950/50 text-emerald-300",
  };

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border px-4 py-2 ${colors[color]}`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      <span className="font-mono text-2xl font-bold tabular-nums">{value}</span>
    </div>
  );
}

export function StatusBanner({
  phase,
  message,
  qrPreview,
}: {
  phase: string;
  message: string;
  qrPreview?: string;
}) {
  const styles: Record<string, string> = {
    idle: "border-slate-600/50 bg-slate-800/60 text-slate-400",
    ready: "border-cyan-500/30 bg-cyan-950/40 text-cyan-200/80",
    scanning:
      "border-cyan-400/50 bg-cyan-950/60 text-cyan-100 animate-pulse",
    success:
      "border-emerald-500/50 bg-emerald-950/50 text-emerald-100",
    error: "border-rose-500/50 bg-rose-950/50 text-rose-100",
    queued:
      "border-amber-500/50 bg-amber-950/50 text-amber-100",
  };

  const icons: Record<string, string> = {
    idle: "○",
    ready: "◎",
    scanning: "◌",
    success: "✓",
    error: "✗",
    queued: "⏳",
  };

  return (
    <div
      className={`flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${styles[phase] ?? styles.idle}`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/20 text-lg font-bold">
        {icons[phase] ?? "○"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{message}</p>
        {qrPreview ? (
          <p className="mt-0.5 truncate font-mono text-xs opacity-80">
            {qrPreview}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function EventLog({ lines }: { lines: string[] }) {
  return (
    <div className="m-3 max-h-[120px] overflow-y-auto rounded-lg border border-slate-700/80 bg-black/70 p-3 font-mono text-[11px] leading-relaxed">
      {lines.map((line, i) => (
        <p
          key={i}
          className={
            line.startsWith("!")
              ? "text-rose-400"
              : line.startsWith(">")
              ? "text-slate-500"
              : "text-cyan-400/90"
          }
        >
          {line}
        </p>
      ))}
      <span className="mt-1 inline-block h-3.5 w-1.5 animate-pulse bg-cyan-500" />
    </div>
  );
}

/** คอลัมน์สั้น (≤4 ตัวอักษร) — ความกว้างคงที่ผ่าน colgroup */
const NARROW_COLUMN_WIDTH: Record<string, string> = {
  Line: "5rem",
  "Scan No": "5rem",
  Cycle: "5rem",
  Takt: "5rem",
};

const NARROW_COLUMN_CLASS: Record<string, string> = {
  Line: "px-1.5 text-center",
  "Scan No": "px-1.5 text-center",
  Cycle: "px-1.5 text-center tabular-nums",
  Takt: "px-1.5 text-center tabular-nums",
};

function isNarrowColumn(col: string): boolean {
  return col in NARROW_COLUMN_WIDTH;
}

function isStatusColumn(col: string): boolean {
  return col.toLowerCase() === "status";
}

function columnCellClass(col: string): string {
  if (isNarrowColumn(col)) return NARROW_COLUMN_CLASS[col];
  if (isStatusColumn(col)) return "min-w-0 px-2 text-center";
  return "min-w-0 px-3 text-left";
}

function TableColGroup({ columns }: { columns: string[] }) {
  return (
    <colgroup>
      {columns.map((col) => {
        const fixed = NARROW_COLUMN_WIDTH[col];
        return (
          <col
            key={col}
            style={fixed ? { width: fixed } : undefined}
          />
        );
      })}
    </colgroup>
  );
}

function TableHead({ columns }: { columns: string[] }) {
  return (
    <thead className="sticky top-0 z-10 bg-slate-800/95 backdrop-blur-sm">
      <tr>
        {columns.map((col) => (
          <th
            key={col}
            className={`whitespace-nowrap border-b border-slate-600/80 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 ${columnCellClass(col)}`}
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function SkeletonRows({
  columns,
  rows,
}: {
  columns: string[];
  rows: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr
          key={i}
          className="border-b border-slate-800/60 transition-colors hover:bg-slate-800/30"
        >
          {columns.map((col) => (
            <td key={col} className={`py-2.5 ${columnCellClass(col)}`}>
              <span className="inline-block h-3 w-full rounded bg-slate-700/25" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function StatusCell({ value }: { value: string }) {
  const v = value.toLowerCase();
  const tone =
    v.includes("new") && !v.includes("finish")
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
      : v.includes("rework")
        ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
        : v.includes("repair")
          ? "bg-rose-500/15 text-rose-300 ring-rose-500/30"
          : v.includes("finish")
            ? "bg-cyan-500/15 text-cyan-300 ring-cyan-500/30"
            : "bg-slate-700/40 text-slate-400 ring-slate-600/40";

  return (
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ring-1 ${tone}`}
    >
      {value}
    </span>
  );
}

export function DataTable({
  columns,
  rows = 6,
  data,
  fillHeight = false,
  loading = false,
  error = null,
  emptyMessage,
}: {
  columns: string[];
  rows?: number;
  data?: string[][];
  fillHeight?: boolean;
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
}) {
  const statusColIndex = columns.findIndex((c) =>
    c.toLowerCase().includes("status"),
  );
  const qrColIndex = columns.indexOf("QR Code");
  const hasData = data && data.length > 0;

  const body = loading ? (
    <SkeletonRows columns={columns} rows={rows} />
  ) : error ? (
    <tr>
      <td
        colSpan={columns.length}
        className="px-4 py-12 text-center text-sm text-rose-400"
      >
        {error}
      </td>
    </tr>
  ) : hasData ? (
    data.map((row, i) => (
      <tr
        key={i}
        className="border-b border-slate-800/60 transition-colors hover:bg-slate-800/40"
      >
        {row.map((cell, j) => (
          <td
            key={j}
            className={`py-2.5 text-slate-300 ${columnCellClass(columns[j] ?? "")} ${j === statusColIndex ? "align-middle" : ""}`}
          >
            {j === statusColIndex && cell !== "—" ? (
              <div className="flex justify-center">
                <StatusCell value={cell} />
              </div>
            ) : j === statusColIndex ? (
              <span className="block text-center text-slate-500">—</span>
            ) : (
              <span
                className={
                  j === qrColIndex
                    ? "block w-full truncate font-mono"
                    : isNarrowColumn(columns[j] ?? "")
                      ? "block truncate text-center tabular-nums"
                      : "block w-full truncate"
                }
                title={cell}
              >
                {cell}
              </span>
            )}
          </td>
        ))}
      </tr>
    ))
  ) : (
    <tr>
      <td
        colSpan={columns.length}
        className="px-4 py-16 text-center text-sm text-slate-500"
      >
        {emptyMessage ?? "ยังไม่มีข้อมูล"}
      </td>
    </tr>
  );

  const table = (
    <table className="w-full table-fixed border-collapse text-left text-xs">
      <TableColGroup columns={columns} />
      <TableHead columns={columns} />
      <tbody>{body}</tbody>
    </table>
  );

  if (fillHeight) {
    return (
      <div className="relative min-h-0 flex-1 overflow-y-auto bg-slate-950/20">
        {loading ? (
          <div className="absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-slate-800">
            <div className="h-full w-1/3 animate-pulse bg-cyan-500" />
          </div>
        ) : null}
        {table}
      </div>
    );
  }

  return <div className="overflow-auto">{table}</div>;
}
