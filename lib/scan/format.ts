/** แสดงเวลาตามที่ได้จาก DB/SP โดยไม่แปลง locale หรือ timezone */
export function displayDateTime(value: string | null | undefined): string {
  if (value == null || value === "") return "—";
  return value;
}
