import type { WalletTxKindFiltered } from "@/entities/client/wallet";

export interface TxKindStyle {
  bg: string;
  fg: string;
  amount: string;
}

const STYLES: Record<WalletTxKindFiltered, TxKindStyle> = {
  in: { bg: "#E8F3EA", fg: "#1F5B2E", amount: "#1F5B2E" },
  out: { bg: "#FDECEC", fg: "#9A1C1C", amount: "#0F0F10" },
  neu: { bg: "#F1F2F4", fg: "#3A3A3A", amount: "#6B6B6B" },
};

export function getTxKindStyle(kind: WalletTxKindFiltered): TxKindStyle {
  return STYLES[kind];
}
