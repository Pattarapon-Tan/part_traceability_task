/** กรองแถวตาราง — ค้นหาในทุกคอลัมน์ (ไม่สนตัวพิมพ์) */
export function filterTableRows(
  rows: string[][],
  query: string,
): string[][] {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;

  return rows.filter((row) =>
    row.some((cell) => cell.toLowerCase().includes(needle)),
  );
}
