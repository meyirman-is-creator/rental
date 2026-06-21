"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  InspectionTelemetry,
  ManualCommand,
} from "@/entities/mechanic/inspection/flow";
import { sendCommand } from "@/entities/mechanic/inspection/flow";
import { getInspectionEvents } from "@/entities/mechanic/inspection/control";

interface State {
  /** Выдан ли ключ машине. true ↔ двигатель можно завести. */
  issued: boolean;
  /** Замки закрыты. true ↔ двери заперты. */
  locked: boolean;
  /** Текущая в полёте команда (для блокировки соответствующей кнопки). */
  pending: ManualCommand | null;
  error: string | null;
}

interface UseKeyRemoteResult extends State {
  /** Toggle ключа: если issued → take_key, иначе give_key. */
  toggleKey: () => Promise<void>;
  /** Закрыть замки. */
  lock: () => Promise<void>;
  /** Открыть замки. */
  unlock: () => Promise<void>;
}

// Хук пульта ключа.
//
// Состояние сводится из двух источников правды:
//   - locked ← `InspectionTelemetry.central_locks_locked` (или агрегат
//     по 4 дверям, если центральный замок null). Источник — `/telemetry`
//     с поллингом 12 c (см. useTelemetryWarning).
//   - issued ← последнее `command_sent` в `/events` с
//     `payload.command ∈ {give_key, take_key}`. give_key → true,
//     take_key → false. Один initial fetch; после своих команд
//     обновляем optimistic, в случае ошибки откатываем.
//
// Команды шлёт через тот же `sendCommand` из flow/api, что и
// существующий `useSendCommand` — POST /api/v2/mechanic-inspections/
// {id}/command. Бэк сам ставит атомарную Celery-таску.
export function useKeyRemoteState(
  rentalId: string,
  telemetry: InspectionTelemetry | null,
): UseKeyRemoteResult {
  // issued — оптимистичный локальный state. Инициализируем undefined,
  // чтобы при первом fetch'е events знать, нужно ли переписать.
  const [issued, setIssued] = useState<boolean>(false);
  const [pending, setPending] = useState<ManualCommand | null>(null);
  const [error, setError] = useState<string | null>(null);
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

  const locked = deriveLocked(telemetry);

  const runCommand = useCallback(
    async (
      command: ManualCommand,
      optimistic: () => void,
      rollback: () => void,
    ) => {
      setPending(command);
      setError(null);
      optimistic();
      try {
        await sendCommand(rentalId, { command });
      } catch (e) {
        if (aliveRef.current) {
          rollback();
          setError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (aliveRef.current) setPending(null);
      }
    },
    [rentalId],
  );

  const toggleKey = useCallback(async () => {
    const prev = issued;
    const next = !issued;
    const cmd: ManualCommand = next ? "give_key" : "take_key";
    await runCommand(
      cmd,
      () => setIssued(next),
      () => setIssued(prev),
    );
  }, [issued, runCommand]);

  const lock = useCallback(async () => {
    // locked — derive из telemetry, не из локального state. Оптимистично
    // мы его не переключаем (телеметрия придёт сама через 12 c); зато
    // показываем pending на кнопке закрытия.
    await runCommand("close_locks", noop, noop);
  }, [runCommand]);

  const unlock = useCallback(async () => {
    await runCommand("open_locks", noop, noop);
  }, [runCommand]);

  return {
    issued,
    locked,
    pending,
    error,
    toggleKey,
    lock,
    unlock,
  };
}

function noop() {
  /* нет optimistic-апдейта для locks */
}

// Из массива событий вычленяем последнюю команду give_key/take_key.
// Бэк по идее отдаёт ASC; на всякий случай не доверяем и сортируем сами
// по createdAt.
function findLastKeyCommand(
  events: { type: string; payload: { command?: unknown }; createdAt: string | null }[],
): "give_key" | "take_key" | null {
  const filtered = events.filter(
    (e) =>
      e.type === "command_sent" &&
      (e.payload.command === "give_key" || e.payload.command === "take_key"),
  );
  if (filtered.length === 0) return null;
  filtered.sort((a, b) => {
    const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
    const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
    return ta - tb;
  });
  const last = filtered[filtered.length - 1];
  return last.payload.command as "give_key" | "take_key";
}

function deriveLocked(telemetry: InspectionTelemetry | null): boolean {
  if (!telemetry) return true;
  // central_locks_locked — самый надёжный сигнал. Если он null (gps_imei
  // отсутствует / fetch failed) — fallback на 4 двери: считаем закрытым
  // только если все 4 явно locked. Это консервативно: до явного сигнала
  // «двери открыты» показываем красный замок.
  if (telemetry.central_locks_locked != null) {
    return Boolean(telemetry.central_locks_locked);
  }
  const doors = [
    telemetry.front_left_door_locked,
    telemetry.front_right_door_locked,
    telemetry.rear_left_door_locked,
    telemetry.rear_right_door_locked,
  ];
  if (doors.every((d) => d === true)) return true;
  if (doors.every((d) => d === false)) return false;
  // смешанное состояние / null — считаем закрытым по умолчанию.
  return true;
}
