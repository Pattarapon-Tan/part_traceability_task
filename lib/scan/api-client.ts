import type {
  ProdQuantities,
  ProductInfo,
  QrScanRaw,
  QrScanState,
  ScanCounters,
  ScanPoint,
} from "@/app/components/smart-scan/types";

type ApiResult<T> = { success: true } & T;
type ApiFail = { success: false; error?: string };

async function requestJson<T>(
  url: string,
  init?: RequestInit,
): Promise<ApiResult<T> | ApiFail> {
  const res = await fetch(url, { ...init, cache: "no-store" });
  return res.json() as Promise<ApiResult<T> | ApiFail>;
}

export async function fetchLines(): Promise<string[]> {
  const res = await requestJson<{ lines: string[] }>("/api/lines");
  if (!res.success) {
    throw new Error(res.error ?? "โหลดรายการสายไม่สำเร็จ");
  }
  return res.lines;
}

export async function fetchAppConstants() {
  const res = await requestJson<{
    company: string;
    factory: string;
    qrRules: {
      marker: string;
      minLen: number;
      maxLen: number;
      debounceSeconds: number;
    };
  }>("/api/config/constants");
  if (!res.success) {
    throw new Error(res.error ?? "โหลด config ไม่สำเร็จ");
  }
  return res;
}

export async function refreshScanDashboard(cdEquip: string, scanPoint: ScanPoint) {
  const res = await requestJson<{
    raw: { count: number; data: QrScanRaw[] };
    state: { count: number; data: QrScanState[] };
    counter: ScanCounters;
  }>("/api/scan/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cdEquip, scanPoint }),
  });

  if (!res.success) {
    throw new Error(res.error ?? "รีเฟรชข้อมูลไม่สำเร็จ");
  }

  return {
    raw: res.raw.data,
    state: res.state.data,
    rawCount: res.raw.count,
    stateCount: res.state.count,
    counter: res.counter,
  };
}

export async function validateQr(rawQr: string) {
  const res = await requestJson<{
    valid: boolean;
    normalizedLabelId: string;
  }>("/api/scan/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rawQr }),
  });

  if (!res.success) {
    throw new Error(res.error ?? "QR ไม่ถูกต้อง");
  }
  return res.normalizedLabelId;
}

export async function fetchLabel(cdEquip: string, labelId: string) {
  const params = new URLSearchParams({ cdEquip, labelId });
  const res = await requestJson<{
    item: ProductInfo;
    revLgNo: string;
    quantities: ProdQuantities;
  }>(`/api/scan/label?${params}`);

  if (!res.success) {
    throw new Error(res.error ?? "ไม่พบข้อมูลป้ายใน MES");
  }
  return {
    product: res.item,
    revLgNo: res.revLgNo,
    labelQuantities: res.quantities,
  };
}

export async function fetchQuantities(
  cdEquip: string,
  revLgNo: string,
  options?: { labelId?: string; scanPoint?: ScanPoint },
) {
  const params = new URLSearchParams({ cdEquip, revLgNo });
  if (options?.labelId) params.set("labelId", options.labelId);
  if (options?.scanPoint) params.set("scanPoint", options.scanPoint);

  const res = await requestJson<{ quantities: ProdQuantities }>(
    `/api/scan/quantities?${params}`,
  );

  if (!res.success) {
    throw new Error(res.error ?? "โหลดจำนวนผลิตไม่สำเร็จ");
  }
  return res.quantities;
}

export async function createScanSession(cdEquip: string, scanPoint: ScanPoint) {
  const res = await requestJson<{ sessionId: string; locked: boolean }>(
    "/api/scan/session",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cdEquip, scanPoint }),
    },
  );

  if (!res.success) {
    throw new Error(res.error ?? "สร้าง session ไม่สำเร็จ");
  }
  return res.sessionId;
}

export async function clearScanSession(cdEquip: string) {
  await requestJson("/api/scan/session", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cdEquip }),
  });
}
