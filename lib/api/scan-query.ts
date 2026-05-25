import type { ScanPoint } from "@/app/components/smart-scan/types";

export function parseScanQuery(searchParams: URLSearchParams): {
  cdEquip: string;
  scanPoint: ScanPoint;
} | { error: string } {
  const cdEquip = searchParams.get("cdEquip")?.trim() ?? "";
  const scanPoint = searchParams.get("scanPoint")?.trim() ?? "";

  if (!cdEquip) {
    return { error: "cdEquip is required" };
  }
  if (scanPoint !== "S1" && scanPoint !== "S2") {
    return { error: "scanPoint must be S1 or S2" };
  }

  return { cdEquip, scanPoint };
}

export function parseCdEquipQuery(searchParams: URLSearchParams): {
  cdEquip: string;
} | { error: string } {
  const cdEquip = searchParams.get("cdEquip")?.trim() ?? "";
  if (!cdEquip) {
    return { error: "cdEquip is required" };
  }
  return { cdEquip };
}

export function parseLabelQuery(searchParams: URLSearchParams): {
  cdEquip: string;
  labelId: string;
} | { error: string } {
  const cdEquip = searchParams.get("cdEquip")?.trim() ?? "";
  const labelId = searchParams.get("labelId")?.trim() ?? "";

  if (!cdEquip) return { error: "cdEquip is required" };
  if (!labelId) return { error: "labelId is required" };

  return { cdEquip, labelId };
}

export function parseQuantitiesQuery(searchParams: URLSearchParams): {
  cdEquip: string;
  revLgNo: string;
  labelId?: string;
  scanPoint?: ScanPoint;
} | { error: string } {
  const cdEquip = searchParams.get("cdEquip")?.trim() ?? "";
  const revLgNo =
    searchParams.get("revLgNo")?.trim() ??
    searchParams.get("noWkOrd")?.trim() ??
    "";
  const labelId = searchParams.get("labelId")?.trim() || undefined;
  const scanPointRaw = searchParams.get("scanPoint")?.trim() ?? "";
  const scanPoint =
    scanPointRaw === "S1" || scanPointRaw === "S2" ? scanPointRaw : undefined;

  if (!cdEquip) return { error: "cdEquip is required" };
  if (!revLgNo) return { error: "revLgNo is required" };

  return { cdEquip, revLgNo, labelId, scanPoint };
}
