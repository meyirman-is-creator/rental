export const REQUIRED_DAYS_PER_MONTH = 15;
export const REQUIRED_MINUTES_PER_MONTH = REQUIRED_DAYS_PER_MONTH * 24 * 60; // 21 600

export function getAvailableMinutes(totalSeconds: number): number {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return 0;
  return Math.floor(totalSeconds / 60);
}

export function isAboveThreshold(totalSeconds: number): boolean {
  return getAvailableMinutes(totalSeconds) >= REQUIRED_MINUTES_PER_MONTH;
}

/** Plain digits, no thousands separator (e.g. 25085). */
export function formatMinutes(minutes: number): string {
  return String(Math.trunc(minutes));
}
