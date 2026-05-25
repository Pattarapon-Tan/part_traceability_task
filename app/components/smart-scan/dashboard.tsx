"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActionButton,
  DataTable,
  EventLog,
  KpiCard,
  HeaderActionBar,
  LineSelect,
  Panel,
  PanelHeader,
  ProductChip,
  ScanPointToggle,
  SearchBar,
  StatusBanner,
} from "./ui";
import {
  clearScanSession,
  createScanSession,
  fetchLabel,
  fetchLines,
  refreshScanDashboard,
  validateQr,
} from "@/lib/scan/api-client";
import { filterTableRows } from "@/lib/scan/filter-table-rows";
import { getLabelIdFromRaw, getLatestRawScan } from "@/lib/scan/latest-raw";
import { rawToTableRows, stateToTableRows } from "@/lib/scan/table-rows";
import type { QrScanRaw } from "./types";
import type {
  ProductInfo,
  ScanCounters,
  ScanPoint,
  UiPhase,
} from "./types";

const RAW_COLUMNS = [
  "Line",
  "Scan No",
  "QR Code",
  "Date",
  "Start",
  "Status",
];

const STATE_COLUMNS = [
  "Line",
  "QR Code",
  "Start",
  "Finish",
  "Cycle",
  "Takt",
  "Status",
];

const EMPTY_PRODUCT: ProductInfo = {
  partNo: "—",
  lgNo: "—",
  model: "—",
  tool: "—",
};

const EMPTY_COUNTERS: ScanCounters = { scanned: null, finished: null };

function formatQty(n: number | null) {
  return n === null ? "—" : n.toLocaleString("th-TH");
}

function getBannerMessage(phase: UiPhase): string {
  switch (phase) {
    case "idle":
      return "เลือกสายงาน (Line) ก่อนสแกน QR";
    case "ready":
      return "พร้อมสแกน — สแกนหรือพิมพ์ QR แล้วกด Enter";
    case "scanning":
      return "กำลังตรวจสอบ QR และดึงข้อมูลจาก MES…";
    case "success":
      return "ดึงข้อมูล MES สำเร็จ — ยังไม่บันทึกลงระบบสแกน";
    case "error":
      return "สแกนไม่สำเร็จ";
    case "queued":
      return "กำลังประมวลผลในคิว — รออัปเดตตาราง…";
    default:
      return "";
  }
}

export function SmartScanDashboard() {
  const qrRef = useRef<HTMLInputElement>(null);

  const [line, setLine] = useState("");
  const [lineLocked, setLineLocked] = useState(false);
  const [scanPoint, setScanPoint] = useState<ScanPoint>("S1");
  const [qrInput, setQrInput] = useState("");
  const [phase, setPhase] = useState<UiPhase>("idle");
  const [errorDetail, setErrorDetail] = useState("");
  const [lastQr, setLastQr] = useState<string | undefined>();

  const [product, setProduct] = useState<ProductInfo>(EMPTY_PRODUCT);
  const [counters, setCounters] = useState<ScanCounters>(EMPTY_COUNTERS);
  const [eventLog, setEventLog] = useState<string[]>([
    "> ระบบ DJ SmartScan Web พร้อมใช้งาน",
    "> รอเลือกสายงาน…",
  ]);
  const [rawTableRows, setRawTableRows] = useState<string[][]>([]);
  const [stateTableRows, setStateTableRows] = useState<string[][]>([]);
  const [rawSearch, setRawSearch] = useState("");
  const [stateSearch, setStateSearch] = useState("");
  const [tablesLoading, setTablesLoading] = useState(false);
  const [tablesError, setTablesError] = useState<string | null>(null);
  const [lineOptions, setLineOptions] = useState<string[]>([
    "D01",
    "D02",
    "D03",
    "D04",
    "D05",
    "D06",
  ]);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const canScan = Boolean(line) && phase !== "scanning";

  const filteredRawRows = useMemo(
    () => filterTableRows(rawTableRows, rawSearch),
    [rawTableRows, rawSearch],
  );

  const filteredStateRows = useMemo(
    () => filterTableRows(stateTableRows, stateSearch),
    [stateTableRows, stateSearch],
  );

  const appendLog = useCallback((line: string) => {
    setEventLog((prev) => [...prev.slice(-24), line]);
  }, []);

  const syncProductFromLatestRaw = useCallback(
    async (cdEquip: string, raw: QrScanRaw[]) => {
      const latest = getLatestRawScan(raw);
      const labelId = latest ? getLabelIdFromRaw(latest) : null;

      if (!labelId) {
        setProduct(EMPTY_PRODUCT);
        setLastQr(undefined);
        return;
      }

      try {
        const { product } = await fetchLabel(cdEquip, labelId);
        setProduct(product);
        setLastQr(labelId);
        appendLog(`> ข้อมูลชิ้นงานจากสแกนล่าสุด: ${labelId.slice(0, 24)}…`);
      } catch (err) {
        setProduct(EMPTY_PRODUCT);
        appendLog(
          `! โหลดข้อมูลชิ้นงานจากประวัติ: ${err instanceof Error ? err.message : "ไม่สำเร็จ"}`,
        );
      }
    },
    [appendLog],
  );

  const loadTables = useCallback(
    async (
      equip?: string,
      point?: ScanPoint,
      options?: { syncProduct?: boolean },
    ) => {
      const cdEquip = equip ?? line;
      const sp = point ?? scanPoint;
      const syncProduct = options?.syncProduct !== false;

      if (!cdEquip) {
        setRawTableRows([]);
        setStateTableRows([]);
        setRawSearch("");
        setStateSearch("");
        setTablesError(null);
        setProduct(EMPTY_PRODUCT);
        return;
      }

      setTablesLoading(true);
      setTablesError(null);

      try {
        const { raw, state, rawCount, stateCount, counter } =
          await refreshScanDashboard(cdEquip, sp);
        setRawTableRows(rawToTableRows(raw));
        setStateTableRows(stateToTableRows(state));
        setCounters({
          scanned: counter.scanned,
          finished: counter.finished,
        });
        appendLog(
          `> โหลดข้อมูล: Raw ${rawCount}, State ${stateCount}, Counter ${counter.scanned}/${counter.finished} (${sp})`,
        );
        if (syncProduct) {
          await syncProductFromLatestRaw(cdEquip, raw);
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "โหลดข้อมูลตารางไม่สำเร็จ";
        setTablesError(msg);
        setRawTableRows([]);
        setStateTableRows([]);
        appendLog(`! ${msg}`);
      } finally {
        setTablesLoading(false);
      }
    },
    [line, scanPoint, appendLog, syncProductFromLatestRaw],
  );

  useEffect(() => {
    void fetchLines()
      .then(setLineOptions)
      .catch(() => appendLog("! โหลดรายการสายจาก API ไม่สำเร็จ"));
  }, [appendLog]);

  useEffect(() => {
    if (canScan && qrRef.current) {
      qrRef.current.focus();
    }
  }, [canScan, scanPoint, line]);

  const handleLineChange = (value: string) => {
    if (lineLocked) return;
    setLine(value);
    if (value) {
      setRawSearch("");
      setStateSearch("");
      appendLog(`> เลือกสาย: ${value}`);
      setPhase("ready");
      void createScanSession(value, scanPoint)
        .then((id) => {
          setSessionId(id);
          setLineLocked(true);
        })
        .catch((err) => {
          appendLog(
            `! Session: ${err instanceof Error ? err.message : "สร้างไม่สำเร็จ"}`,
          );
        });
      void loadTables(value, scanPoint);
    } else {
      setPhase("idle");
      setLineLocked(false);
      setSessionId(null);
      setRawTableRows([]);
      setStateTableRows([]);
      setRawSearch("");
      setStateSearch("");
      setTablesError(null);
      setProduct(EMPTY_PRODUCT);
      setLastQr(undefined);
      appendLog("> ยกเลิกการเลือกสาย");
    }
  };

  const handleScanPointChange = (next: ScanPoint) => {
    setScanPoint(next);
    setRawSearch("");
    setStateSearch("");
    if (line) {
      void createScanSession(line, next).then(setSessionId).catch(() => undefined);
      void loadTables(line, next);
    }
  };

  const handleClearSession = () => {
    if (line) {
      void clearScanSession(line).catch(() => undefined);
    }
    setLine("");
    setLineLocked(false);
    setSessionId(null);
    setQrInput("");
    setPhase("idle");
    setErrorDetail("");
    setLastQr(undefined);
    setProduct(EMPTY_PRODUCT);
    setCounters(EMPTY_COUNTERS);
    setRawTableRows([]);
    setStateTableRows([]);
    setRawSearch("");
    setStateSearch("");
    setTablesError(null);
    appendLog("> ล้าง session — ปลดล็อกสายงาน");
  };

  const simulateScan = useCallback(
    async (raw: string) => {
      if (!line) {
        setPhase("error");
        setErrorDetail("กรุณาเลือกสายงานก่อนสแกน");
        appendLog("! ไม่ได้เลือกสายงาน");
        return;
      }

      setPhase("scanning");
      setErrorDetail("");
      appendLog(`> สแกน ${scanPoint}: ${raw.slice(0, 24)}…`);

      try {
        const normalized = await validateQr(raw.trim());
        setLastQr(normalized);

        const { product } = await fetchLabel(line, normalized);
        setProduct(product);

        setPhase("success");
        appendLog("✓ ดึงข้อมูล MES จาก API สำเร็จ");
        setQrInput("");
        await loadTables(undefined, undefined, { syncProduct: false });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "สแกนไม่สำเร็จ";
        setPhase("error");
        setErrorDetail(msg);
        appendLog(`! ${msg}`);
        setQrInput("");
      }
    },
    [line, scanPoint, appendLog, loadTables],
  );

  const handleQrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrInput.trim() || !canScan) return;
    void simulateScan(qrInput);
  };

  const bannerMessage =
    phase === "error" && errorDetail
      ? errorDetail
      : getBannerMessage(phase);

  return (
    <div className="dashboard-bg flex h-dvh flex-col overflow-hidden">
      {/* Header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/95 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-lg shadow-cyan-500/25">
            DJ
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                DJ SmartScan
              </h1>
              <span className="rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                Web v0.2
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Part Traceability · สายประกอบ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 sm:gap-4">
          <LineSelect
            value={line}
            onChange={handleLineChange}
            disabled={lineLocked}
            options={lineOptions}
          />
          <ScanPointToggle value={scanPoint} onChange={handleScanPointChange} />
          <HeaderActionBar
            onRefresh={() => void loadTables()}
            onClearSession={handleClearSession}
            refreshDisabled={!line || tablesLoading}
            clearDisabled={!line && !lineLocked}
            refreshing={tablesLoading}
          />
          <div className="hidden items-center gap-2 pb-0.5 text-xs text-slate-500 lg:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                phase === "error"
                  ? "bg-rose-400"
                  : phase === "scanning" || phase === "queued"
                    ? "bg-amber-400 animate-pulse"
                    : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
              }`}
            />
            {lineLocked ? "Session ล็อก" : "พร้อม"}
            <span className="font-mono text-slate-600">
              {new Date().toLocaleDateString("th-TH")}
            </span>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 sm:p-4">
        {/* Product + counters */}
        <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-12">
          <Panel className="lg:col-span-8">
            <PanelHeader title="ข้อมูลชิ้นงาน" subtitle="จาก MES · SP_Productivity" />
            <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
              <ProductChip label="Part No" value={product.partNo} />
              <ProductChip label="Lot (LG)" value={product.lgNo} />
              <ProductChip label="Model" value={product.model} />
              <ProductChip label="Tool" value={product.tool} />
            </div>
          </Panel>
          <div className="grid min-h-[112px] grid-cols-2 gap-2 lg:col-span-4">
            <KpiCard
              label="สแกนแล้ว"
              value={formatQty(counters.scanned)}
              accent="cyan"
            />
            <KpiCard
              label="จบแล้ว"
              value={formatQty(counters.finished)}
              accent="emerald"
            />
          </div>
        </div>

        {/* QR scan zone */}
        <Panel className="shrink-0">
          <form onSubmit={handleQrSubmit} className="p-3 sm:p-4">
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              สแกน QR / Label ID
              {scanPoint === "S1" ? " (จุดเริ่ม S1)" : " (จุดจบ S2)"}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <input
                  ref={qrRef}
                  type="text"
                  value={qrInput}
                  disabled={!canScan}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder={
                    canScan
                      ? "วางเคอร์เซอร์ที่นี่แล้วสแกน หรือพิมพ์ QR แล้วกด Enter…"
                      : "เลือกสายงานก่อนเพื่อเปิดช่องสแกน"
                  }
                  className="h-12 w-full rounded-xl border border-slate-600/80 bg-slate-950/80 px-4 pr-12 font-mono text-sm text-slate-100 placeholder:text-slate-600 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-45 sm:h-14 sm:text-base"
                  autoComplete="off"
                  spellCheck={false}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-600">
                  ⌁
                </span>
              </div>
              <ActionButton
                type="submit"
                variant="primary"
                disabled={!canScan || !qrInput.trim()}
                className="h-12 shrink-0 px-6 sm:h-14"
              >
                ยืนยันสแกน
              </ActionButton>
            </div>
          </form>
        </Panel>

        <StatusBanner
          phase={phase}
          message={bannerMessage}
          qrPreview={lastQr ? `QR: ${lastQr}` : undefined}
        />

        {/* Tables */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-2">
          <Panel className="flex min-h-0 flex-col overflow-hidden">
            <PanelHeader
              title="ประวัติสแกน"
              subtitle="Raw History · SP_AUTOSCAN"
            />
            <SearchBar
              value={rawSearch}
              onChange={setRawSearch}
              onClear={() => setRawSearch("")}
              disabled={!line || tablesLoading}
              matchCount={filteredRawRows.length}
              totalCount={rawTableRows.length}
            />
            <DataTable
              columns={RAW_COLUMNS}
              data={line ? filteredRawRows : undefined}
              rows={5}
              fillHeight
              loading={tablesLoading}
              error={tablesError}
              emptyMessage={
                !line
                  ? "เลือกสายงานเพื่อโหลดข้อมูล"
                  : rawTableRows.length === 0
                    ? "ยังไม่มีประวัติการสแกนในสายนี้"
                    : "ไม่พบข้อมูลที่ตรงกับคำค้นหา"
              }
            />
            <div className="shrink-0 border-t border-slate-700/50">
              <PanelHeader title="Event Log" />
              <EventLog lines={eventLog} />
            </div>
          </Panel>

          <Panel className="flex min-h-0 flex-col overflow-hidden">
            <PanelHeader
              title="รายละเอียดการผลิต"
              subtitle={`State · ${scanPoint}`}
            />
            <SearchBar
              value={stateSearch}
              onChange={setStateSearch}
              onClear={() => setStateSearch("")}
              disabled={!line || tablesLoading}
              matchCount={filteredStateRows.length}
              totalCount={stateTableRows.length}
            />
            <DataTable
              columns={STATE_COLUMNS}
              data={line ? filteredStateRows : undefined}
              rows={8}
              fillHeight
              loading={tablesLoading}
              error={tablesError}
              emptyMessage={
                !line
                  ? "เลือกสายงานเพื่อโหลดข้อมูล"
                  : stateTableRows.length === 0
                    ? "ยังไม่มีข้อมูล State ในสายนี้"
                    : "ไม่พบข้อมูลที่ตรงกับคำค้นหา"
              }
            />
          </Panel>
        </div>
      </main>
    </div>
  );
}
