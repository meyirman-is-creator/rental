import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MyCarMonthsResponse } from "../model/types";

export async function fetchMyCarMonths(
  carId: string,
): Promise<MyCarMonthsResponse> {
  const url = `${getRestApiOrigin()}/api/v2/my-cars/${encodeURIComponent(carId)}/months`;
  return authGetJson<MyCarMonthsResponse>(url);
}
