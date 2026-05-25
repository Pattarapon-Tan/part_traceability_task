import type {
  ProdQuantities,
  ProductInfo,
  QrScanRaw,
  QrScanState,
  ScanCounters,
  ScanPoint,
} from "@/app/components/smart-scan/types";
import { getAutoscanPool } from "./autoscan";
import { getMesPool } from "./mes";
import { insertWorkOrderFromLabel } from "./work-order";
import {
  pickDate,
  pickInt,
  pickNumber,
  pickNumberByKeyIncludes,
  pickString,
  type SqlRow,
} from "./sql-row";

function mapRawRow(row: SqlRow): QrScanRaw {
  return {
    cdEquip: pickString(row, "CdEquip", "cdEquip"),
    scanPoint: pickString(row, "ScanPoint", "scanPoint"),
    labelId: pickString(row, "LabelId", "labelId"),
    qrCode: pickString(row, "QrCode", "qrCode", "LabelId", "labelId"),
    createdAt: pickDate(row, "CreatedAt", "createdAt"),
    insertedAt: pickDate(row, "InsertedAt", "insertedAt"),
    finishedAt: pickDate(row, "FinishedAt", "finishedAt"),
    timestamp: pickDate(row, "Timestamp", "timestamp"),
    status: pickString(row, "Status", "status"),
  };
}

function mapStateRow(row: SqlRow): QrScanState {
  return {
    cdEquip: pickString(row, "CdEquip", "cdEquip"),
    scanPoint: pickString(row, "ScanPoint", "scanPoint"),
    qrCode: pickString(row, "QrCode", "qrCode"),
    createdAt: pickDate(row, "CreatedAt", "createdAt"),
    finishedAt: pickDate(row, "FinishedAt", "finishedAt"),
    diff: pickInt(row, "Diff", "diff"),
    prevTime: pickDate(row, "PrevTime", "prevTime"),
    taktTime: pickInt(row, "TaktTime", "taktTime"),
    status: pickString(row, "Status", "status"),
  };
}

function mapCounterRow(row: SqlRow): ScanCounters {
  return {
    scanned: pickInt(row, "CounterQty", "counterQty"),
    finished: pickInt(row, "FinishQty", "finishQty"),
  };
}

function mapLabelRow(row: SqlRow): ProductInfo & {
  revLgNo: string;
  quantities: ProdQuantities;
  labelRow: SqlRow;
} {
  return {
    partNo: pickString(row, "CdGItem", "cdGItem") || "—",
    lgNo: pickString(row, "LgNo", "lgNo") || "—",
    model: pickString(row, "ModelSuffix", "modelSuffix") || "—",
    tool: pickString(row, "ItemMat", "itemMat") || "—",
    revLgNo: pickString(row, "RevLgNo", "revLgNo"),
    quantities: mapQtyRow(row),
    labelRow: row,
  };
}

function mapQtyRow(row: SqlRow): ProdQuantities {
  return {
    orderQty:
      pickNumber(row, "OrderQty", "orderQty", "ORDER_QTY", "Order_Qty") ??
      pickNumberByKeyIncludes(row, "order"),
    prodQty:
      pickNumber(row, "ProdQty", "prodQty", "PROD_QTY", "Prod_Qty") ??
      pickNumberByKeyIncludes(row, "prod"),
    remainQty:
      pickNumber(row, "RemainQty", "remainQty", "REMAIN_QTY", "Remain_Qty") ??
      pickNumberByKeyIncludes(row, "remain"),
  };
}

function firstNonEmptyRecordset(recordsets: SqlRow[][]): SqlRow[] {
  if (!recordsets?.length) return [];
  for (const rs of recordsets) {
    if (rs?.length) return rs;
  }
  return recordsets[0] ?? [];
}

async function execAutoscan(
  actionType: string,
  inputs: Record<string, string>,
): Promise<SqlRow[]> {
  const pool = await getAutoscanPool();
  const request = pool.request().input("ActionType", actionType);
  for (const [key, value] of Object.entries(inputs)) {
    request.input(key, value);
  }
  const result = await request.execute("dbo.SP_AUTOSCAN");
  return firstNonEmptyRecordset(result.recordsets as SqlRow[][]);
}

export async function fetchQrScanRaw(
  cdEquip: string,
  scanPoint: ScanPoint,
): Promise<QrScanRaw[]> {
  const actionType = scanPoint === "S1" ? "SQL_005" : "SQL_007";
  const rows = await execAutoscan(actionType, {
    CdEquip: cdEquip,
    ScanPoint: scanPoint,
  });
  return rows.map(mapRawRow);
}

export async function fetchQrScanState(
  cdEquip: string,
  scanPoint: ScanPoint,
): Promise<QrScanState[]> {
  const actionType = scanPoint === "S1" ? "SQL_009" : "SQL_010";
  const rows = await execAutoscan(actionType, {
    CdEquip: cdEquip,
    ScanPoint: scanPoint,
  });
  return rows.map(mapStateRow);
}

export async function fetchQrScanCounter(cdEquip: string): Promise<ScanCounters> {
  const rows = await execAutoscan("SQL_011", { CdEquip: cdEquip });
  if (!rows.length) {
    return { scanned: 0, finished: 0 };
  }
  return mapCounterRow(rows[0]);
}

export async function fetchLabelInfo(
  cdEquip: string,
  labelId: string,
): Promise<
  (ProductInfo & {
    revLgNo: string;
    quantities: ProdQuantities;
    labelRow: SqlRow;
  }) | null
> {
  const pool = await getMesPool();
  const result = await pool
    .request()
    .input("Action_Type", "SQL_003")
    .input("CdEquip", cdEquip)
    .input("LabelId", labelId)
    .execute("dbo.SP_Productivity");

  const recordsets = result.recordsets as SqlRow[][];
  const rows = recordsets[0] ?? [];
  if (!rows.length) return null;

  if (process.env.NODE_ENV === "development") {
    console.info("[SP_Productivity SQL_003] columns:", Object.keys(rows[0]));
  }

  return mapLabelRow(rows[0]);
}

async function execMesAutoscan(
  actionType: string,
  inputs: Record<string, string>,
): Promise<SqlRow[]> {
  const pool = await getMesPool();
  const request = pool.request().input("ActionType", actionType);
  const paramList = ["@ActionType=@ActionType"];
  for (const [key, value] of Object.entries(inputs)) {
    request.input(key, value);
    paramList.push(`@${key}=@${key}`);
  }

  const result = await request.query(
    `EXEC dbo.SP_AUTOSCAN ${paramList.join(", ")}`,
  );
  return firstNonEmptyRecordset(result.recordsets as SqlRow[][]);
}

function hasQuantityValues(qty: ProdQuantities): boolean {
  return (
    qty.orderQty != null || qty.prodQty != null || qty.remainQty != null
  );
}

const EMPTY_QTY: ProdQuantities = {
  orderQty: null,
  prodQty: null,
  remainQty: null,
};

async function queryMesProdQty(
  cdEquip: string,
  revLgNo: string,
): Promise<ProdQuantities> {
  const rows = await execMesAutoscan("SQL_013", {
    CdEquip: cdEquip,
    NoWkOrd: revLgNo,
  });
  if (!rows.length) return EMPTY_QTY;
  const mapped = mapQtyRow(rows[0]);
  return hasQuantityValues(mapped) ? mapped : EMPTY_QTY;
}

export async function fetchProdQuantities(
  cdEquip: string,
  revLgNo: string,
  options?: {
    labelQuantities?: ProdQuantities;
    labelRow?: SqlRow;
    scanPoint?: ScanPoint;
  },
): Promise<ProdQuantities> {
  const labelQuantities = options?.labelQuantities;
  if (labelQuantities && hasQuantityValues(labelQuantities)) {
    return labelQuantities;
  }

  if (!revLgNo?.trim()) {
    return labelQuantities ?? EMPTY_QTY;
  }

  let qty = await queryMesProdQty(cdEquip, revLgNo);

  if (
    !hasQuantityValues(qty) &&
    options?.scanPoint === "S1" &&
    options?.labelRow
  ) {
    try {
      await insertWorkOrderFromLabel(options.labelRow);
      qty = await queryMesProdQty(cdEquip, revLgNo);
    } catch (err) {
      console.warn("[SP_WORKORDER SQL_001]", err);
    }
  }

  return hasQuantityValues(qty) ? qty : (labelQuantities ?? EMPTY_QTY);
}

export async function fetchScanDashboard(
  cdEquip: string,
  scanPoint: ScanPoint,
) {
  const [raw, state, counter] = await Promise.all([
    fetchQrScanRaw(cdEquip, scanPoint),
    fetchQrScanState(cdEquip, scanPoint),
    fetchQrScanCounter(cdEquip),
  ]);

  return {
    raw,
    state,
    counter,
    rawCount: raw.length,
    stateCount: state.length,
  };
}
