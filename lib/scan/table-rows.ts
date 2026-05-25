import type { QrScanRaw, QrScanState } from "@/app/components/smart-scan/types";
import { displayDateTime } from "./format";

export function rawToTableRows(items: QrScanRaw[]): string[][] {
  return items.map((row, index) => [
    row.cdEquip || "—",
    row.scanPoint || String(index + 1),
    row.qrCode || row.labelId || "—",
    displayDateTime(row.createdAt),
    displayDateTime(row.insertedAt ?? row.createdAt),
    row.status || "—",
  ]);
}

export function stateToTableRows(items: QrScanState[]): string[][] {
  return items.map((row) => [
    row.cdEquip || "—",
    row.qrCode || "—",
    displayDateTime(row.createdAt),
    displayDateTime(row.finishedAt),
    row.diff != null ? String(row.diff) : "—",
    row.taktTime != null ? String(row.taktTime) : "—",
    row.status || "—",
  ]);
}
