import { parseQuantitiesQuery } from "@/lib/api/scan-query";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import {
  fetchLabelInfo,
  fetchProdQuantities,
} from "@/lib/db/scan-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const parsed = parseQuantitiesQuery(new URL(request.url).searchParams);
  if ("error" in parsed) {
    return jsonError(parsed.error, 400);
  }

  try {
    let labelRow;
    let labelQuantities;
    if (parsed.labelId) {
      const label = await fetchLabelInfo(parsed.cdEquip, parsed.labelId);
      if (label) {
        labelRow = label.labelRow;
        labelQuantities = label.quantities;
      }
    }

    const quantities = await fetchProdQuantities(
      parsed.cdEquip,
      parsed.revLgNo,
      {
        labelQuantities,
        labelRow,
        scanPoint: parsed.scanPoint,
      },
    );

    return jsonOk({
      cdEquip: parsed.cdEquip,
      revLgNo: parsed.revLgNo,
      quantities,
    });
  } catch (err) {
    console.error("[GET /api/scan/quantities]", err);
    return jsonError(getErrorMessage(err, "Failed to fetch quantities"), 500);
  }
}
