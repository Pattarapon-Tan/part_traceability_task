import type { QrScanRaw } from "@/app/components/smart-scan/types";

function rawSortTime(row: QrScanRaw): string {
  return row.insertedAt ?? row.createdAt ?? row.timestamp ?? "";
}

/** แถวประวัติสแกนล่าสุดตามวันเวลา (ใหม่สุดก่อน) */
export function getLatestRawScan(rows: QrScanRaw[]): QrScanRaw | null {
  if (rows.length === 0) return null;
  return [...rows].sort((a, b) =>
    rawSortTime(b).localeCompare(rawSortTime(a)),
  )[0];
}

export function getLabelIdFromRaw(row: QrScanRaw): string | null {
  const id = (row.qrCode || row.labelId || "").trim();
  return id || null;
}
