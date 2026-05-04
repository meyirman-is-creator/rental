import { authPostJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  CreateTopupRequest,
  CreateTopupResponse,
} from "../model/create-topup";

export function createTopup(
  body: CreateTopupRequest,
): Promise<CreateTopupResponse> {
  const url = `${getRestApiOrigin()}/api/v2/payments/forte/create`;
  return authPostJson<CreateTopupResponse>(url, body);
}
