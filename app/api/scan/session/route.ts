import type { ScanPoint } from "@/app/components/smart-scan/types";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import {
  createScanSession,
  deleteScanSession,
} from "@/lib/session/scan-session-store";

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

    const session = createScanSession(cdEquip, scanPoint as ScanPoint);
    return jsonOk({
      sessionId: session.sessionId,
      locked: session.locked,
      cdEquip: session.cdEquip,
      scanPoint: session.scanPoint,
    });
  } catch (err) {
    return jsonError(getErrorMessage(err, "Failed to create session"), 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      sessionId?: string;
      cdEquip?: string;
    };
    const url = new URL(request.url);
    const sessionId =
      body.sessionId?.trim() || url.searchParams.get("sessionId")?.trim();
    const cdEquip =
      body.cdEquip?.trim() || url.searchParams.get("cdEquip")?.trim();

    if (!sessionId && !cdEquip) {
      return jsonError("sessionId or cdEquip is required", 400);
    }

    const removed = deleteScanSession(sessionId || undefined, cdEquip || undefined);
    return jsonOk({ cleared: removed });
  } catch (err) {
    return jsonError(getErrorMessage(err, "Failed to clear session"), 500);
  }
}
