import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";
import { normalizeAndValidateQr } from "@/lib/qr/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { rawQr?: string };
    const rawQr = body.rawQr?.trim() ?? "";
    if (!rawQr) {
      return jsonError("rawQr is required", 400);
    }

    const result = normalizeAndValidateQr(rawQr);
    if (!result.valid) {
      return jsonError(`${result.errorCode}: ${result.message}`, 400);
    }

    return jsonOk({
      valid: true,
      normalizedLabelId: result.normalizedLabelId,
      message: "QR format valid",
    });
  } catch (err) {
    return jsonError(getErrorMessage(err, "Validation failed"), 500);
  }
}
