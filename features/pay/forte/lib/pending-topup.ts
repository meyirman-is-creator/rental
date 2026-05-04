const PENDING_KEY = "azv_pending_topup_v2";

export interface PendingTopup {
  trackingId: string;
  amount: number;
  ts: number;
  returnUrl?: string | null;
}

export function readPendingTopup(): PendingTopup | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingTopup;
    if (!parsed?.trackingId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writePendingTopup(value: PendingTopup): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PENDING_KEY, JSON.stringify(value));
}

export function clearPendingTopup(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PENDING_KEY);
}
