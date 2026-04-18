import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MyCarDetailResponse } from "../model/types";

export async function fetchMyCarDetail(
  carId: string,
  month?: number,
  year?: number,
): Promise<MyCarDetailResponse> {
  const params = new URLSearchParams();
  if (month != null) params.set("month", String(month));
  if (year != null) params.set("year", String(year));
  const qs = params.toString();
  const url = `${getRestApiOrigin()}/api/v2/my-cars/${encodeURIComponent(carId)}${qs ? `?${qs}` : ""}`;
  return authGetJson<MyCarDetailResponse>(url);
}
