export type ScanPoint = "S1" | "S2";

export type UiPhase =
  | "idle"
  | "ready"
  | "scanning"
  | "success"
  | "error"
  | "queued";

export interface ProductInfo {
  partNo: string;
  lgNo: string;
  model: string;
  tool: string;
}

export interface ProdQuantities {
  orderQty: number | null;
  prodQty: number | null;
  remainQty: number | null;
}

export interface ScanCounters {
  scanned: number | null;
  finished: number | null;
}

export interface QrScanRaw {
  cdEquip: string;
  scanPoint: string;
  labelId: string;
  qrCode: string;
  createdAt: string | null;
  insertedAt: string | null;
  finishedAt: string | null;
  timestamp: string | null;
  status: string;
}

export interface QrScanState {
  cdEquip: string;
  scanPoint: string;
  qrCode: string;
  createdAt: string | null;
  finishedAt: string | null;
  diff: number | null;
  prevTime: string | null;
  taktTime: number | null;
  status: string;
}

export interface ScanListResponse<T> {
  success: boolean;
  cdEquip?: string;
  scanPoint?: ScanPoint;
  count?: number;
  data?: T[];
  error?: string;
}
