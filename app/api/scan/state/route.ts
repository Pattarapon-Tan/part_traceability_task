import { parseScanQuery } from "@/lib/api/scan-query";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import { fetchQrScanState } from "@/lib/db/scan-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const parsed = parseScanQuery(new URL(request.url).searchParams);
  if ("error" in parsed) {
    return jsonError(parsed.error, 400);
  }

  try {
    const data = await fetchQrScanState(parsed.cdEquip, parsed.scanPoint);
    return jsonOk({
      cdEquip: parsed.cdEquip,
      scanPoint: parsed.scanPoint,
      count: data.length,
      data,
    });
  } catch (err) {
    console.error("[GET /api/scan/state]", err);
    return jsonError(
      getErrorMessage(err, "Failed to fetch scan state data"),
      500,
    );
  }
}
