import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MyGuarantorsResponseDto } from "../model/types";

export function fetchMyGuarantors(): Promise<MyGuarantorsResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/my_guarantors`;
  return authGetJson<MyGuarantorsResponseDto>(url);
}
