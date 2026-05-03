import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { GuarantorContractsResponseDto } from "../model/types";

export function fetchGuarantorContracts(): Promise<GuarantorContractsResponseDto> {
  const url = `${getRestApiOrigin()}/api/v2/guarantor/contracts`;
  return authGetJson<GuarantorContractsResponseDto>(url);
}
