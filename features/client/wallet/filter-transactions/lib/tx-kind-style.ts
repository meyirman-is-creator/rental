import type { WalletTxKindFiltered } from "@/entities/client/wallet";

export interface TxKindStyle {
  bg: string;
  fg: string;
  amount: string;
}

/**
 * Стили для типов транзакций.
 * Используют CSS-переменные дизайн-системы — автоматически переключаются между light/dark.
 *  - in (пополнение)   → success-зелёный
 *  - out (списание)    → orange-accent
 *  - neu (нейтральные) → нейтральные surface-цвета
 */
const STYLES: Record<WalletTxKindFiltered, TxKindStyle> = {
  in: {
    bg: "var(--success-soft)",
    fg: "var(--success)",
    amount: "var(--success)",
  },
  out: {
    bg: "var(--accent-tint)",
    fg: "var(--accent)",
    amount: "var(--text-1)",
  },
  neu: {
    bg: "var(--surface-2)",
    fg: "var(--text-2)",
    amount: "var(--text-3)",
  },
};

export function getTxKindStyle(kind: WalletTxKindFiltered): TxKindStyle {
  return STYLES[kind];
}
