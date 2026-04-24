export type WalletTxKind = "all" | "in" | "out" | "neu";

export type WalletTxKindFiltered = Exclude<WalletTxKind, "all">;

export interface WalletTransactionDto {
  id: string;
  type: string;
  kind: WalletTxKindFiltered;
  label: string;
  description: string | null;
  amount: number;
  balance_after: number;
  created_at: string;
  related_rental_id: string | null;
}

export interface WalletTransactionsCounts {
  all: number;
  in: number;
  out: number;
  neu: number;
}

export interface WalletTransactionsResponseDto {
  transactions: WalletTransactionDto[];
  total: number;
  counts: WalletTransactionsCounts;
}
