import { randomUUID } from "crypto";
import type { ScanPoint } from "@/app/components/smart-scan/types";
import type { ScanSessionRecord } from "@/lib/config/app-config";

const sessions = new Map<string, ScanSessionRecord>();
const equipIndex = new Map<string, string>();

function equipKey(cdEquip: string) {
  return cdEquip.trim().toUpperCase();
}

export function createScanSession(
  cdEquip: string,
  scanPoint: ScanPoint,
): ScanSessionRecord {
  const key = equipKey(cdEquip);
  const existingId = equipIndex.get(key);
  if (existingId) {
    sessions.delete(existingId);
  }

  const session: ScanSessionRecord = {
    sessionId: randomUUID(),
    cdEquip: cdEquip.trim(),
    scanPoint,
    locked: true,
    createdAt: new Date().toISOString(),
  };

  sessions.set(session.sessionId, session);
  equipIndex.set(key, session.sessionId);
  return session;
}

export function getScanSession(sessionId: string): ScanSessionRecord | null {
  return sessions.get(sessionId) ?? null;
}

export function getScanSessionByEquip(cdEquip: string): ScanSessionRecord | null {
  const id = equipIndex.get(equipKey(cdEquip));
  if (!id) return null;
  return sessions.get(id) ?? null;
}

export function deleteScanSession(sessionId?: string, cdEquip?: string): boolean {
  if (sessionId) {
    const record = sessions.get(sessionId);
    if (!record) return false;
    sessions.delete(sessionId);
    equipIndex.delete(equipKey(record.cdEquip));
    return true;
  }

  if (cdEquip) {
    const key = equipKey(cdEquip);
    const id = equipIndex.get(key);
    if (!id) return false;
    sessions.delete(id);
    equipIndex.delete(key);
    return true;
  }

  return false;
}

export function clearAllScanSessions() {
  sessions.clear();
  equipIndex.clear();
}
