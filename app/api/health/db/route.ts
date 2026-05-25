import { getAutoscanPool } from "@/lib/db/autoscan";
import { getMesPool } from "@/lib/db/mes";
import { getErrorMessage, jsonOk, jsonError } from "@/lib/api/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const status: Record<string, { ok: boolean; error?: string }> = {};

  try {
    const pool = await getAutoscanPool();
    await pool.request().query("SELECT 1 AS ok");
    status.autoscan = { ok: true };
  } catch (err) {
    status.autoscan = {
      ok: false,
      error: getErrorMessage(err, "AUTOSCAN unreachable"),
    };
  }

  try {
    const pool = await getMesPool();
    await pool.request().query("SELECT 1 AS ok");
    status.mes = { ok: true };
  } catch (err) {
    status.mes = {
      ok: false,
      error: getErrorMessage(err, "MES unreachable"),
    };
  }

  const success = status.autoscan?.ok && status.mes?.ok;
  if (!success) {
    return jsonError("One or more databases unreachable", 503);
  }

  return jsonOk({
    autoscan: process.env.AUTOSCAN_DB_NAME ?? "AUTOSCAN",
    mes: process.env.MES_DB_NAME ?? "MES_DB",
    status,
  });
}
