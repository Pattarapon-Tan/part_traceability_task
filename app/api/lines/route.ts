import { getLineOptions } from "@/lib/config/app-config";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const lines = getLineOptions();
    return jsonOk({ lines, count: lines.length });
  } catch (err) {
    return jsonError(getErrorMessage(err, "Failed to load lines"));
  }
}
