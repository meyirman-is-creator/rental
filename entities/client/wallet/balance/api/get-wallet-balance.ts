import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { WalletBalanceDto } from "../model/types";

export function fetchWalletBalance(): Promise<WalletBalanceDto> {
  const url = `${getRestApiOrigin()}/api/v2/wallet/balance`;
  return authGetJson<WalletBalanceDto>(url);
}
