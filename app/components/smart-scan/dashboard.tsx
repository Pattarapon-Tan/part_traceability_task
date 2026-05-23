import {
  ActionButton,
  EmptyTable,
  FieldLabel,
  InfoRow,
  Panel,
  PanelHeader,
  SearchBar,
  SelectField,
} from "./ui";

const SCAN_COLUMNS = [
  "Line No",
  "Scan No",
  "QR Code",
  "Date",
  "Start Time",
  "Status",
];

const DETAIL_COLUMNS = [
  "Line No",
  "QR Code",
  "Date",
  "Start Time",
  "Finish Time",
  "Cycle Time",
  "Takt Time",
  "Status",
];

export function SmartScanDashboard() {
  return (
    <div className="dashboard-bg flex min-h-screen flex-col">
      {/* Title bar */}
      <header className="flex items-center justify-between border-b border-slate-700/80 bg-slate-950/90 px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-lg shadow-cyan-500/20">
            DJ
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              DJ SmartScan
            </h1>
            <p className="text-[11px] text-slate-500">
              Part Traceability · Line Monitoring
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            System Ready
          </span>
          <span className="hidden font-mono sm:inline">
            {new Date().toLocaleDateString("en-GB")}
          </span>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-3 p-4">
        {/* Top control panel */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          {/* Connection */}
          <Panel className="xl:col-span-3">
            <PanelHeader title="Connection" />
            <div className="grid grid-cols-3 gap-3 p-4">
              <SelectField label="Com Port" options={["COM1", "COM2", "COM3"]} />
              <SelectField label="Data Bits" options={["7", "8"]} />
              <SelectField label="Line No" options={["1", "2", "3"]} />
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-slate-700/50 px-4 py-3">
              <fieldset className="flex gap-4">
                {["RS 232", "USB", "TCP"].map((mode) => (
                  <label
                    key={mode}
                    className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-400"
                  >
                    <input
                      type="radio"
                      name="conn"
                      className="accent-cyan-500"
                      defaultChecked={mode === "RS 232"}
                    />
                    {mode}
                  </label>
                ))}
              </fieldset>
              <button
                type="button"
                className="ml-auto flex h-14 min-w-[140px] flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-lg font-bold uppercase tracking-widest text-white shadow-lg shadow-cyan-600/30 transition hover:from-cyan-500 hover:to-blue-500 active:scale-[0.98] sm:flex-none"
              >
                Scan
              </button>
            </div>
          </Panel>

          {/* Product info */}
          <Panel className="xl:col-span-3">
            <PanelHeader title="Product" />
            <div className="px-4 py-1">
              <InfoRow label="Part No" value="—" />
              <InfoRow label="LG No" value="—" />
              <InfoRow label="Model Suffix" value="—" />
              <InfoRow label="Tool" value="—" />
            </div>
          </Panel>

          {/* KPI counters */}
          <div className="grid grid-cols-2 gap-3 xl:col-span-3">
            <div className="flex flex-col overflow-hidden rounded-xl border border-blue-500/40 bg-gradient-to-br from-blue-600 to-blue-800 shadow-lg shadow-blue-900/40">
              <span className="bg-blue-900/40 px-4 py-2 text-center text-xs font-bold uppercase tracking-widest text-blue-100">
                Counter
              </span>
              <span className="flex flex-1 items-center justify-center py-4 font-mono text-5xl font-bold text-white tabular-nums">
                —
              </span>
            </div>
            <div className="flex flex-col overflow-hidden rounded-xl border border-emerald-500/40 bg-gradient-to-br from-emerald-600 to-emerald-800 shadow-lg shadow-emerald-900/40">
              <span className="bg-emerald-900/40 px-4 py-2 text-center text-xs font-bold uppercase tracking-widest text-emerald-100">
                Finish
              </span>
              <span className="flex flex-1 items-center justify-center py-4 font-mono text-5xl font-bold text-white tabular-nums">
                —
              </span>
            </div>
          </div>

          {/* Actions */}
          <Panel className="xl:col-span-3">
            <PanelHeader
              title="Control"
              action={
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full bg-slate-600 ring-2 ring-slate-700"
                    title="Status"
                  />
                  <ActionButton className="h-7 px-2 text-[10px]">
                    Refresh
                  </ActionButton>
                </div>
              }
            />
            <div className="grid grid-cols-2 gap-2 p-3">
              <ActionButton variant="success" className="col-span-2 h-12">
                1# Scan Start
              </ActionButton>
              <ActionButton variant="primary" className="h-12">
                2# Scan Finish
              </ActionButton>
              <ActionButton variant="warning" className="h-12">
                3# Scan Alert
              </ActionButton>
              <ActionButton variant="danger" className="col-span-2 h-10">
                Exit
              </ActionButton>
            </div>
          </Panel>
        </div>

        {/* QR status bar */}
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-700/90 to-emerald-600/90 px-5 py-3 shadow-inner shadow-emerald-950/30">
          <FieldLabel>
            <span className="text-emerald-100/80">QRcode</span>
          </FieldLabel>
          <span className="font-mono text-sm text-emerald-50/40 sm:text-base">
            Waiting for scan…
          </span>
        </div>

        {/* Tables */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel className="flex min-h-[280px] flex-col overflow-hidden">
            <PanelHeader title="Scan History" />
            <SearchBar />
            <EmptyTable columns={SCAN_COLUMNS} />
          </Panel>
          <Panel className="flex min-h-[280px] flex-col overflow-hidden">
            <PanelHeader title="Production Detail" />
            <SearchBar />
            <EmptyTable columns={DETAIL_COLUMNS} />
          </Panel>
        </div>

        {/* Event log */}
        <Panel className="max-w-2xl">
          <PanelHeader title="Event log" />
          <div className="m-3 rounded-lg border border-slate-700 bg-black/60 p-4 font-mono text-xs leading-relaxed text-slate-600">
            <p className="text-slate-500">&gt; System initialized.</p>
            <p className="text-slate-600">&gt; Waiting for scan events…</p>
            <span className="mt-2 inline-block h-4 w-2 animate-pulse bg-cyan-500/60" />
          </div>
        </Panel>
      </main>
    </div>
  );
}
