import { parseCdEquipQuery } from "@/lib/api/scan-query";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import { fetchQrScanCounter } from "@/lib/db/scan-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const parsed = parseCdEquipQuery(new URL(request.url).searchParams);
  if ("error" in parsed) {
    return jsonError(parsed.error, 400);
  }

  try {
    const counter = await fetchQrScanCounter(parsed.cdEquip);
    return jsonOk({ cdEquip: parsed.cdEquip, counter });
  } catch (err) {
    console.error("[GET /api/scan/counter]", err);
    return jsonError(getErrorMessage(err, "Failed to fetch counter"), 500);
  }
}
