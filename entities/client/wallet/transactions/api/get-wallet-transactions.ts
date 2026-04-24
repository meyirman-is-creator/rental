import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  WalletTransactionsResponseDto,
  WalletTxKind,
} from "../model/types";

interface FetchWalletTransactionsParams {
  limit?: number;
  offset?: number;
  kind?: WalletTxKind;
}

export function fetchWalletTransactions(
  params: FetchWalletTransactionsParams = {},
): Promise<WalletTransactionsResponseDto> {
  const qs = new URLSearchParams();
  qs.set("limit", String(params.limit ?? 1000));
  if (params.offset && params.offset > 0) {
    qs.set("offset", String(params.offset));
  }
  if (params.kind && params.kind !== "all") {
    qs.set("kind", params.kind);
  }
  const url = `${getRestApiOrigin()}/api/v2/wallet/transactions?${qs.toString()}`;
  return authGetJson<WalletTransactionsResponseDto>(url);
}
