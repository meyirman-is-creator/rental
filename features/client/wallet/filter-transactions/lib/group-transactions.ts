import type { WalletTransactionDto } from "@/entities/client/wallet";

export type TxDayKey = "today" | "yesterday" | "absolute";

export interface TxDayGroup {
  key: string;
  dayKey: TxDayKey;
  isoDate: string;
  items: WalletTransactionDto[];
  sum: number;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function diffInDays(a: Date, b: Date): number {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000);
}

function isoDateOnly(d: Date): string {
  const yyyy = String(d.getFullYear()).padStart(4, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Группирует транзакции по дню. Внутри группы сохраняется исходный порядок
 * (ожидается DESC по created_at — как отдаёт сервер).
 *
 * dayKey:
 *   - "today" — если день совпадает с now;
 *   - "yesterday" — если ровно вчерашний день;
 *   - "absolute" — иначе (рендерим из isoDate).
 */
export function groupTransactionsByDay(
  txs: WalletTransactionDto[],
  now: Date = new Date(),
): TxDayGroup[] {
  const order: string[] = [];
  const map = new Map<string, TxDayGroup>();

  for (const tx of txs) {
    const dt = new Date(tx.created_at);
    const iso = isoDateOnly(dt);
    let group = map.get(iso);
    if (!group) {
      const diff = diffInDays(now, dt);
      const dayKey: TxDayKey =
        diff === 0 ? "today" : diff === 1 ? "yesterday" : "absolute";
      group = { key: iso, dayKey, isoDate: iso, items: [], sum: 0 };
      map.set(iso, group);
      order.push(iso);
    }
    group.items.push(tx);
    group.sum += tx.amount;
  }

  return order.map((iso) => {
    const g = map.get(iso);
    if (!g) {
      return { key: iso, dayKey: "absolute", isoDate: iso, items: [], sum: 0 };
    }
    return g;
  });
}
