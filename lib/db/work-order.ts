import sql from "mssql";
import { getAutoscanPool } from "./autoscan";
import { pickDate, pickInt, pickNumber, pickString, type SqlRow } from "./sql-row";

function toDate(value: string | null): Date {
  if (!value) return new Date();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** TVP สำหรับ SP_WORKORDER SQL_001 — ตาม Desktop InsertWorkNo (S1) */
function buildItemLabelTvp(row: SqlRow): sql.Table {
  const table = new sql.Table("dbo.ItemLabelAutoDataType");
  table.columns.add("Factory", sql.NVarChar(50));
  table.columns.add("Company", sql.NVarChar(50));
  table.columns.add("DtLabel", sql.NVarChar(50));
  table.columns.add("LabelID", sql.NVarChar(100));
  table.columns.add("CdGItem", sql.NVarChar(100));
  table.columns.add("CdProce", sql.NVarChar(50));
  table.columns.add("CdEquip", sql.NVarChar(50));
  table.columns.add("CdTeam", sql.NVarChar(50));
  table.columns.add("ModelSuffix", sql.NVarChar(200));
  table.columns.add("ItemMat", sql.NVarChar(200));
  table.columns.add("NumSort", sql.Int);
  table.columns.add("LgLine", sql.NVarChar(50));
  table.columns.add("LabelQty", sql.Float);
  table.columns.add("LabelState", sql.NVarChar(50));
  table.columns.add("RevLgNo", sql.NVarChar(100));
  table.columns.add("LgNo", sql.NVarChar(100));
  table.columns.add("RefNo", sql.NVarChar(100));
  table.columns.add("LabelCustType1", sql.NVarChar(100));
  table.columns.add("LabelCustType2", sql.NVarChar(100));
  table.columns.add("LabelCustType3", sql.NVarChar(100));
  table.columns.add("LabelCustType4", sql.NVarChar(100));
  table.columns.add("LabelCustType5", sql.NVarChar(100));
  table.columns.add("Create_User", sql.NVarChar(50));
  table.columns.add("Create_Time", sql.DateTime);
  table.columns.add("Update_User", sql.NVarChar(50));
  table.columns.add("Update_Time", sql.DateTime);

  table.rows.add({
    Factory: pickString(row, "Factory", "factory"),
    Company: pickString(row, "Company", "company"),
    DtLabel: pickString(row, "DtLabel", "dtLabel"),
    LabelID: pickString(row, "LabelID", "labelID", "LabelId"),
    CdGItem: pickString(row, "CdGItem", "cdGItem"),
    CdProce: pickString(row, "CdProce", "cdProce"),
    CdEquip: pickString(row, "CdEquip", "cdEquip"),
    CdTeam: pickString(row, "CdTeam", "cdTeam"),
    ModelSuffix: pickString(row, "ModelSuffix", "modelSuffix"),
    ItemMat: pickString(row, "ItemMat", "itemMat"),
    NumSort: pickInt(row, "NumSort", "numSort") ?? 0,
    LgLine: pickString(row, "LgLine", "lgLine"),
    LabelQty: pickNumber(row, "LabelQty", "labelQty") ?? 0,
    LabelState: pickString(row, "LabelState", "labelState"),
    RevLgNo: pickString(row, "RevLgNo", "revLgNo"),
    LgNo: pickString(row, "LgNo", "lgNo"),
    RefNo: pickString(row, "RefNo", "refNo"),
    LabelCustType1: pickString(row, "LabelCustType1", "labelCustType1"),
    LabelCustType2: pickString(row, "LabelCustType2", "labelCustType2"),
    LabelCustType3: pickString(row, "LabelCustType3", "labelCustType3"),
    LabelCustType4: pickString(row, "LabelCustType4", "labelCustType4"),
    LabelCustType5: pickString(row, "LabelCustType5", "labelCustType5"),
    Create_User: pickString(row, "Create_User", "create_User"),
    Create_Time: toDate(pickDate(row, "Create_Time", "create_Time")),
    Update_User: pickString(row, "Update_User", "update_User"),
    Update_Time: toDate(pickDate(row, "Update_Time", "update_Time")),
  });

  return table;
}

/** ลงทะเบียน WO บน AUTOSCAN ก่อนดึง SQL_013 (ตาม Desktop เมื่อ S1) */
export async function insertWorkOrderFromLabel(row: SqlRow): Promise<void> {
  const pool = await getAutoscanPool();
  const tvp = buildItemLabelTvp(row);
  await pool
    .request()
    .input("ActionType", "SQL_001")
    .input("Data", tvp)
    .execute("dbo.SP_WORKORDER");
}
