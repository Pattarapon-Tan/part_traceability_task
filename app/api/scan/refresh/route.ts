import type { ScanPoint } from "@/app/components/smart-scan/types";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import { fetchScanDashboard } from "@/lib/db/scan-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      cdEquip?: string;
      scanPoint?: string;
    };
    const cdEquip = body.cdEquip?.trim() ?? "";
    const scanPoint = body.scanPoint?.trim() ?? "";

    if (!cdEquip) return jsonError("cdEquip is required", 400);
    if (scanPoint !== "S1" && scanPoint !== "S2") {
      return jsonError("scanPoint must be S1 or S2", 400);
    }

    const data = await fetchScanDashboard(cdEquip, scanPoint as ScanPoint);
    return jsonOk({
      cdEquip,
      scanPoint,
      raw: { count: data.rawCount, data: data.raw },
      state: { count: data.stateCount, data: data.state },
      counter: data.counter,
    });
  } catch (err) {
    console.error("[POST /api/scan/refresh]", err);
    return jsonError(getErrorMessage(err, "Failed to refresh scan data"), 500);
  }
}
