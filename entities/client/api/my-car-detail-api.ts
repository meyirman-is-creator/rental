import { authGetJson, getRestApiOrigin } from "@/shared/api/rest-client";
import type {
  MyCarDetailResponse,
  MyCarMonthsResponse,
} from "@/shared/types/my-car-detail";

export async function fetchMyCarMonths(
  carId: string,
): Promise<MyCarMonthsResponse> {
  const url = `${getRestApiOrigin()}/api/v2/my-cars/${encodeURIComponent(carId)}/months`;
  return authGetJson<MyCarMonthsResponse>(url);
}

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
