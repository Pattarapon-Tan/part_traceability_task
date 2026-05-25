import type { ScanPoint } from "@/app/components/smart-scan/types";

const DEFAULT_LINES = ["D01", "D02", "D03", "D04", "D05", "D06"];

export function getLineOptions(): string[] {
  const raw = process.env.AUTOSCAN_LINES?.trim();
  if (!raw) return DEFAULT_LINES;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getAppConstants() {
  return {
    company: process.env.SMARTSCAN_COMPANY ?? "1000",
    factory: process.env.SMARTSCAN_FACTORY ?? "CF001",
    qrRules: {
      marker: "K202",
      minLen: 21,
      maxLen: 27,
      debounceSeconds: 15,
    },
  };
}

export type ScanSessionRecord = {
  sessionId: string;
  cdEquip: string;
  scanPoint: ScanPoint;
  locked: boolean;
  createdAt: string;
};
