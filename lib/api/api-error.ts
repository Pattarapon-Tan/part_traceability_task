import { NextResponse } from "next/server";

export function jsonError(message: string, status = 500) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function jsonOk<T extends Record<string, unknown>>(body: T) {
  return NextResponse.json({ success: true, ...body });
}

export function getErrorMessage(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback;
}
