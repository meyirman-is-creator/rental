import { authFetch } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";

export interface CheckCarResult {
  rentalId: string | null;
  message: string | null;
}

export async function checkCar(
  carId: string,
  signal?: AbortSignal,
): Promise<CheckCarResult> {
  const origin = getRestApiOrigin();
  const res = await authFetch(`${origin}/mechanic/check-car/${carId}`, {
    method: "POST",
    signal,
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const detail =
      typeof data?.detail === "string" ? data.detail : "Failed to accept inspection";
    throw new Error(detail);
  }
  return {
    rentalId:
      typeof data?.rental_id === "string" ? (data.rental_id as string) : null,
    message: typeof data?.message === "string" ? (data.message as string) : null,
  };
}
