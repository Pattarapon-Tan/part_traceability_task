import type { ScanPoint } from "@/app/components/smart-scan/types";
import { refreshScanDashboard } from "./api-client";

/** @deprecated ใช้ refreshScanDashboard จาก api-client แทน */
export async function fetchScanTables(cdEquip: string, scanPoint: ScanPoint) {
  return refreshScanDashboard(cdEquip, scanPoint);
}
