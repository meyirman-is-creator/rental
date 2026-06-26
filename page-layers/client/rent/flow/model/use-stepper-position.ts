"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  RentalNextStep,
  RentalState,
} from "@/entities/client/rent/flow";

type Override = RentalNextStep | null;

interface UseStepperPositionResult {
  /** Текущий шаг, который реально показываем пользователю. */
  current: RentalNextStep | null;
  /** Зафиксировать UI на текущем шаге — серверные сдвиги `next_step`
   *  игнорируем до `clearOverride()`. */
  lockHere: () => void;
  /** Снять лок: `current` снова синхронизируется с серверным `next_step`. */
  clearOverride: () => void;
}

/**
 * Локальный «обзор» поверх серверного `state.next_step`.
 *
 * Зачем: после успешного PATCH /photos бэк сразу отдаёт свежий `next_step`
 * следующего шага. Если ничего не делать — UI моментально улетает вперёд,
 * пользователь не успевает увидеть превью загруженного фото и не получает
 * фидбек «всё, шаг закрыт, жми Далее».
 *
 * Решение: после успешной загрузки шаг вызывает `lockHere()` — `override`
 * запоминает текущий шаг, `lockedRef` запрещает синхронизироваться с
 * серверными движениями вперёд. Пользователь видит свой шаг с превью,
 * нажимает Primary («Далее»), что зовёт `clearOverride()` — лок снимается,
 * `current` возвращается к `state.next_step`, и UI едет дальше.
 *
 * При unmount/reload `useState` пересоздаётся → override = null → первый
 * рендер берёт серверный `next_step` как есть. То есть «если пользователь
 * вышел и зашёл обратно — открывается следующий шаг автоматом».
 */
export function useStepperPosition(
  state: RentalState | undefined,
): UseStepperPositionResult {
  const serverNext = state?.next_step ?? null;
  const [override, setOverride] = useState<Override>(null);
  const lockedRef = useRef(false);

  // Если override совпал с server next_step (пользователь нажал Далее и
  // серверный шаг догнал) — отпускаем лок естественно.
  useEffect(() => {
    if (lockedRef.current) return;
    if (override && override !== serverNext) {
      setOverride(null);
    }
  }, [serverNext, override]);

  const current: RentalNextStep | null = override ?? serverNext;

  const lockHere = useCallback(() => {
    if (!current) return;
    lockedRef.current = true;
    setOverride(current);
  }, [current]);

  const clearOverride = useCallback(() => {
    lockedRef.current = false;
    setOverride(null);
  }, []);

  return { current, lockHere, clearOverride };
}
