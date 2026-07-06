"use client";

import { useCallback, useState } from "react";
import type { RentTelemetry } from "@/entities/client/rent/drive";
import { sendRentCommand } from "@/entities/client/rent/drive";

type ManualCommand = "open_locks" | "close_locks" | "give_key" | "take_key";

interface State {
  issued: boolean;
  locked: boolean;
  pending: ManualCommand | null;
  error: string | null;
}

interface UseKeyRemoteResult extends State {
  toggleKey: () => Promise<void>;
  lock: () => Promise<void>;
  unlock: () => Promise<void>;
  /** Toggle ключа недоступен по чек-листу after-фазы:
   *   - owner: после первой загруженной фотки салона (after_interior.have ≥ 1);
   *   - рентер: после успешного селфи (after_selfie.ok === true).
   *  До этих событий клиент может выдавать/скрывать ключ (в т.ч. в обычной
   *  езде, пока чек-лист ещё пустой/нулевой). */
  toggleKeyDisabled: boolean;
  /** Команды open_locks / close_locks недоступны после ack guide.read —
   *  замки заперты до завершения аренды. UI делает кнопки disabled. */
  locksDisabled: boolean;
}

interface KeyGateFlags {
  isOwner: boolean;
  selfieDone: boolean;
  interiorHasPhoto: boolean;
  guideRead: boolean;
}

export function useKeyRemoteState(
  rentalId: string,
  telemetry: RentTelemetry | null,
  flags: KeyGateFlags,
): UseKeyRemoteResult {
  const { isOwner, selfieDone, interiorHasPhoto, guideRead } = flags;
  const [issued, setIssued] = useState<boolean>(false);
  const [optimisticLocked, setOptimisticLocked] = useState<boolean>(true);
  const [pending, setPending] = useState<ManualCommand | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Если telemetry не даёт однозначного сигнала (central_locks_locked=null,
  // двери все прикрыты) — используем optimisticLocked, который отражает
  // последнее подтверждённое действие клиента (unlock / lock CTA).
  const derived = deriveLocked(telemetry);
  const locked = derived ?? optimisticLocked;

  // Сигналы напрямую из чек-листа /state, без опоры на `next_step`
  // (тот может быть null уже когда вся after-фаза закрыта, но статус
  // ещё IN_USE — на индекс шага опираться нельзя).
  const toggleKeyDisabled = isOwner ? interiorHasPhoto : selfieDone;
  const locksDisabled = guideRead;

  // После take_key объективно ключ скрыт; после close_locks замки заперты.
  // Производное состояние, чтобы UI не «мигал» промежуточным значением.
  const effectiveIssued = toggleKeyDisabled ? false : issued;
  const effectiveLocked = locksDisabled ? true : locked;

  const runCommand = useCallback(
    async (
      command: ManualCommand,
      optimistic: () => void,
      rollback: () => void,
    ) => {
      setPending(command);
      setError(null);
      triggerHaptic(command);
      optimistic();
      try {
        await sendRentCommand(rentalId, command);
      } catch (e) {
        rollback();
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setPending(null);
      }
    },
    [rentalId],
  );

  const toggleKey = useCallback(async () => {
    if (toggleKeyDisabled) return;
    const prev = issued;
    const next = !issued;
    const cmd: ManualCommand = next ? "give_key" : "take_key";
    await runCommand(
      cmd,
      () => setIssued(next),
      () => setIssued(prev),
    );
  }, [issued, runCommand, toggleKeyDisabled]);

  const lock = useCallback(async () => {
    if (locksDisabled) return;
    const prev = optimisticLocked;
    await runCommand(
      "close_locks",
      () => setOptimisticLocked(true),
      () => setOptimisticLocked(prev),
    );
  }, [runCommand, optimisticLocked, locksDisabled]);

  const unlock = useCallback(async () => {
    if (locksDisabled) return;
    const prev = optimisticLocked;
    await runCommand(
      "open_locks",
      () => setOptimisticLocked(false),
      () => setOptimisticLocked(prev),
    );
  }, [runCommand, optimisticLocked, locksDisabled]);

  return {
    issued: effectiveIssued,
    locked: effectiveLocked,
    pending,
    error,
    toggleKey,
    lock,
    unlock,
    toggleKeyDisabled,
    locksDisabled,
  };
}

type HapticIntensity = "light" | "medium" | "heavy";

function triggerHaptic(command: ManualCommand): void {
  if (typeof window === "undefined") return;

  const intensity: HapticIntensity =
    command === "close_locks"
      ? "heavy"
      : command === "open_locks"
        ? "medium"
        : "light";

  try {
    window.ReactNativeWebView?.postMessage(
      JSON.stringify({ action: "haptic", data: { intensity } }),
    );
  } catch {
    /* postMessage не должен бросать */
  }

  const vibrate = navigator.vibrate?.bind(navigator);
  if (!vibrate) return;
  const pattern: number | number[] =
    intensity === "heavy" ? [25, 50, 25] : intensity === "medium" ? 30 : 18;
  try {
    vibrate(pattern);
  } catch {
    /* iOS Safari ignore */
  }
}

function deriveLocked(telemetry: RentTelemetry | null): boolean | null {
  if (!telemetry) return null;
  if (telemetry.central_locks_locked != null) {
    return Boolean(telemetry.central_locks_locked);
  }
  // Клиентская telemetry знает только `*_open` (в отличие от
  // механической, где идёт `*_locked`). Открытая дверь → однозначно
  // не заперто. Закрытые двери о замке ничего не говорят: их можно
  // прикрыть при открытом замке. Раньше тут возвращали `true` при
  // всех закрытых — UI лгал «Двери заперты» после
  // rental_main_contract.open_locks, когда клиент подходил к машине.
  // Возвращаем `null` в неопределённости — вызывающий откатится на
  // `optimisticLocked` (последнее подтверждённое действие клиента).
  const doors = [
    telemetry.front_left_door_open,
    telemetry.front_right_door_open,
    telemetry.rear_left_door_open,
    telemetry.rear_right_door_open,
  ];
  if (doors.some((d) => d === true)) return false;
  return null;
}
