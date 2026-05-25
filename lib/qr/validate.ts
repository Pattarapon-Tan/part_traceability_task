export type QrValidationResult =
  | { valid: true; normalizedLabelId: string }
  | { valid: false; errorCode: string; message: string };

export function normalizeAndValidateQr(rawQr: string): QrValidationResult {
  const trimmed = rawQr.trim();
  const idx = trimmed.indexOf("K202");
  if (idx < 0) {
    return {
      valid: false,
      errorCode: "QR_INVALID_FORMAT",
      message: "QR ต้องมี K202",
    };
  }

  const normalized = trimmed.slice(idx).trim();
  if (normalized.length < 21 || normalized.length > 27) {
    return {
      valid: false,
      errorCode: "QR_INVALID_LENGTH",
      message: "ความยาวจาก K202 ต้องอยู่ระหว่าง 21–27 ตัวอักษร",
    };
  }

  return { valid: true, normalizedLabelId: normalized };
}
