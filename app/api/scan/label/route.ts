import { parseLabelQuery } from "@/lib/api/scan-query";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import { fetchLabelInfo } from "@/lib/db/scan-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const parsed = parseLabelQuery(new URL(request.url).searchParams);
  if ("error" in parsed) {
    return jsonError(parsed.error, 400);
  }

  try {
    const item = await fetchLabelInfo(parsed.cdEquip, parsed.labelId);
    if (!item) {
      return jsonError("Label not found in MES", 404);
    }

    const { revLgNo, quantities, labelRow: _labelRow, ...product } = item;
    return jsonOk({
      cdEquip: parsed.cdEquip,
      labelId: parsed.labelId,
      revLgNo,
      item: product,
      quantities,
    });
  } catch (err) {
    console.error("[GET /api/scan/label]", err);
    return jsonError(getErrorMessage(err, "Failed to fetch label"), 500);
  }
}
