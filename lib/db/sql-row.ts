export type SqlRow = Record<string, unknown>;

export function pickString(row: SqlRow, ...keys: string[]): string {
  for (const key of keys) {
    const direct = row[key];
    if (direct != null && direct !== "") return String(direct);

    const match = Object.keys(row).find(
      (k) => k.toLowerCase() === key.toLowerCase(),
    );
    if (match != null && row[match] != null && row[match] !== "") {
      return String(row[match]);
    }
  }
  return "";
}

/**
 * datetime จาก SQL Server (ไม่มี timezone) — driver มักใส่ "นาฬิกาบน DB"
 * ลง UTC slot ของ Date; ใช้ getUTC* จึงได้ค่าเดียวกับ SSMS (เช่น 08:57 ไม่กลาย 15:57)
 */
function dateToSqlString(value: Date): string {
  const pad = (n: number, width = 2) => String(n).padStart(width, "0");
  return `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())} ${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}:${pad(value.getUTCSeconds())}.${pad(value.getUTCMilliseconds(), 3)}`;
}

export function pickDate(row: SqlRow, ...keys: string[]): string | null {
  for (const key of keys) {
    const direct = row[key];
    if (direct instanceof Date) return dateToSqlString(direct);
    if (typeof direct === "string" && direct) return direct.trim();

    const match = Object.keys(row).find(
      (k) => k.toLowerCase() === key.toLowerCase(),
    );
    if (match != null) {
      const val = row[match];
      if (val instanceof Date) return dateToSqlString(val);
      if (typeof val === "string" && val) return val.trim();
    }
  }
  return null;
}

export function pickInt(row: SqlRow, ...keys: string[]): number | null {
  for (const key of keys) {
    const direct = row[key];
    if (typeof direct === "number" && !Number.isNaN(direct)) {
      return Math.trunc(direct);
    }

    const match = Object.keys(row).find(
      (k) => k.toLowerCase() === key.toLowerCase(),
    );
    if (match != null && typeof row[match] === "number") {
      return Math.trunc(row[match] as number);
    }
  }
  return null;
}

export function coerceNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string") {
    const n = Number(value.replace(/,/g, "").trim());
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

function pickRawValue(row: SqlRow, key: string): unknown {
  const direct = row[key];
  if (direct != null && direct !== "") return direct;

  const match = Object.keys(row).find(
    (k) => k.toLowerCase() === key.toLowerCase(),
  );
  if (match != null && row[match] != null && row[match] !== "") {
    return row[match];
  }
  return null;
}

export function pickNumber(row: SqlRow, ...keys: string[]): number | null {
  for (const key of keys) {
    const n = coerceNumber(pickRawValue(row, key));
    if (n != null) return n;
  }
  return null;
}

export function pickNumberByKeyIncludes(
  row: SqlRow,
  fragment: string,
): number | null {
  const needle = fragment.toLowerCase();
  for (const [key, value] of Object.entries(row)) {
    if (!key.toLowerCase().includes(needle)) continue;
    const n = coerceNumber(value);
    if (n != null) return n;
  }
  return null;
}
