"use client";

import { useCallback, useState } from "react";
import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";
import type { KeyCommand } from "./use-key-command";
import { deriveLocked } from "./lib/telemetry";

interface UseKeyStateResult {
  /** Замки закрыты. true ↔ двери заперты. */
  locked: boolean;
  /** Закрыть замки. */
  lock: () => Promise<void>;
  /** Открыть замки. */
  unlock: () => Promise<void>;
}

// locked сводится из двух источников правды:
//   - если в проп пришла telemetry, берём её `central_locks_locked`
//     (или агрегат по 4 дверям при null);
//   - если telemetry = null (на control-page polling выключен —
//     `/telemetry` дёргается только в /flow на photos.after.* и
//     complete), используем оптимистичный локальный state, который
//     переключается при каждом успешном open_locks / close_locks.
//
// После ack гайда «Завершение аренды» ушёл close_locks (locksDisabled=
// true) → замки заперты до /complete, `locked` эффективно возвращается
// true, руками трогать нельзя.
export function useKeyState(
  telemetry: InspectionTelemetry | null,
  locksDisabled: boolean,
  runCommand: KeyCommand["runCommand"],
): UseKeyStateResult {
  // optimisticLocked — fallback на случай отсутствия telemetry. По
  // умолчанию true (консервативно «закрыто»), переключается синхронно
  // в lock()/unlock() и откатывается при ошибке команды.
  const [optimisticLocked, setOptimisticLocked] = useState<boolean>(true);

  const locked =
    telemetry != null ? deriveLocked(telemetry) : optimisticLocked;

  const lock = useCallback(async () => {
    if (locksDisabled) return;
    // На control-page telemetry = null, поэтому переключаем
    // оптимистично — иначе UI ничего не покажет, пока следующий
    // визит на /flow не подгрузит свежий snapshot. При ошибке —
    // откат на предыдущее значение.
    const prev = optimisticLocked;
    await runCommand(
      "close_locks",
      () => setOptimisticLocked(true),
      () => setOptimisticLocked(prev),
    );
  }, [runCommand, locksDisabled, optimisticLocked]);

  const unlock = useCallback(async () => {
    if (locksDisabled) return;
    const prev = optimisticLocked;
    await runCommand(
      "open_locks",
      () => setOptimisticLocked(false),
      () => setOptimisticLocked(prev),
    );
  }, [runCommand, locksDisabled, optimisticLocked]);

  const effectiveLocked = locksDisabled ? true : locked;
  return { locked: effectiveLocked, lock, unlock };
}
