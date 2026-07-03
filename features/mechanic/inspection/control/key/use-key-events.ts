"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getInspectionEvents } from "@/entities/mechanic/inspection/control";
import type { KeyCommand } from "./use-key-command";
import { findLastKeyCommand } from "./lib/events";

interface UseKeyEventsResult {
  /** Выдан ли ключ машине. true ↔ двигатель можно завести. */
  issued: boolean;
  /** Toggle ключа: если issued → take_key, иначе give_key. */
  toggleKey: () => Promise<void>;
}

// issued ← последнее `command_sent` в `/events` с
// `payload.command ∈ {give_key, take_key}`. give_key → true,
// take_key → false. Один initial fetch; после своих команд обновляем
// optimistic, в случае ошибки откатываем.
//
// После загрузки after-селфи бэк автоматически отправил take_key.
// Кнопка остаётся видимой, но залочена (toggleKeyDisabled=true) —
// в этом состоянии `issued` эффективно возвращается false.
export function useKeyEvents(
  rentalId: string,
  toggleKeyDisabled: boolean,
  runCommand: KeyCommand["runCommand"],
): UseKeyEventsResult {
  const [issued, setIssued] = useState<boolean>(false);
  const initialFetched = useRef(false);
  const aliveRef = useRef(true);

  // Initial pull events. Делаем один раз при mount. Если потом юзер
  // отправит команду — обновляем optimistic, refetch не нужен.
  useEffect(() => {
    aliveRef.current = true;
    if (initialFetched.current || !rentalId) return;
    initialFetched.current = true;

    getInspectionEvents(rentalId)
      .then((events) => {
        if (!aliveRef.current) return;
        const lastKeyCmd = findLastKeyCommand(events);
        if (lastKeyCmd === "give_key") setIssued(true);
        else if (lastKeyCmd === "take_key") setIssued(false);
        // null → оставляем дефолт (false: ключ скрыт).
      })
      .catch(() => {
        // Тихая ошибка — фронт всё равно работоспособен с дефолтом.
      });

    return () => {
      aliveRef.current = false;
    };
  }, [rentalId]);

  const toggleKey = useCallback(async () => {
    if (toggleKeyDisabled) return;
    const prev = issued;
    const next = !issued;
    await runCommand(
      next ? "give_key" : "take_key",
      () => setIssued(next),
      () => setIssued(prev),
    );
  }, [issued, runCommand, toggleKeyDisabled]);

  // Производное состояние: после take_key ключ объективно скрыт,
  // даже если локальный issued ещё не обновился из событий.
  const effectiveIssued = toggleKeyDisabled ? false : issued;

  return { issued: effectiveIssued, toggleKey };
}
