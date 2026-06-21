"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  InspectionTelemetry,
  ManualCommand,
  NextStep,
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
  /**
   * Toggle ключа недоступен — после загрузки after-селфи бэк
   * автоматически отправил take_key. Кнопка остаётся видимой, но
   * залочена, чтобы механик не пытался «вернуть» ключ через панель.
   */
  toggleKeyDisabled: boolean;
  /**
   * Команды open_locks / close_locks недоступны — гайд прочитан,
   * на ack'е ушёл close_locks. До конца осмотра замки не трогаем.
   */
  locksDisabled: boolean;
}

// «Прогрессивная» шкала шагов pipeline. Используется только для
// сравнения позиции `nextStep`, поэтому держим локально, не таща
// сюда STEP_ORDER из page-layer'а. Порядок after-фазы: селфи → салон
// → гайд → кузов → акт → завершение.
const STEP_PROGRESS: NextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
  "start",
  "photos.after.selfie",
  "photos.after.interior",
  "guide.read",
  "photos.after.exterior",
  "contract.return",
  "complete",
];
const IDX_AFTER_SELFIE = STEP_PROGRESS.indexOf("photos.after.selfie");
const IDX_GUIDE = STEP_PROGRESS.indexOf("guide.read");

// Хук пульта ключа.
//
// Состояние сводится из двух источников правды:
//   - locked — если в проп пришла telemetry, берём её
//     `central_locks_locked` (или агрегат по 4 дверям при null);
//     если telemetry = null (на control-page polling выключен —
//     `/telemetry` дёргается только в /flow на photos.after.* и
//     complete), используем оптимистичный локальный state, который
//     переключается при каждом успешном open_locks / close_locks.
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
  nextStep: NextStep | null,
): UseKeyRemoteResult {
  // issued — оптимистичный локальный state. Инициализируем undefined,
  // чтобы при первом fetch'е events знать, нужно ли переписать.
  const [issued, setIssued] = useState<boolean>(false);
  // optimisticLocked — fallback на случай отсутствия telemetry. По
  // умолчанию true (консервативно «закрыто»), переключается синхронно
  // в lock()/unlock() и откатывается при ошибке команды.
  const [optimisticLocked, setOptimisticLocked] = useState<boolean>(true);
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

  // Если telemetry есть — она source of truth; иначе используем
  // оптимистичный локальный state (control-page больше не поллит
  // /telemetry, см. блок-комментарий выше).
  const locked = telemetry != null ? deriveLocked(telemetry) : optimisticLocked;

  const runCommand = useCallback(
    async (
      command: ManualCommand,
      optimistic: () => void,
      rollback: () => void,
    ) => {
      setPending(command);
      setError(null);
      // Тактильный отклик в момент нажатия, до сетевого запроса —
      // механик чувствует «команда ушла», даже если связь медленная.
      // Разные паттерны: ключ — лёгкий клик, открытие — средний,
      // закрытие — двойной (это самое «весомое» действие, защищаемся
      // от случайного запирания самого себя).
      triggerHaptic(command);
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

  // Прогрессивные блокировки:
  //  - после after-селфи бэк сам отправил take_key → ключ забран,
  //    кнопку «Показать/Скрыть ключ» больше не даём дёрнуть;
  //  - после ack гайда «Завершение аренды» ушёл close_locks → замки
  //    заперты до /complete, открывать/закрывать руками нельзя.
  // Вычисляем по `nextStep`: если он уже «дальше» соответствующего шага,
  // значит шаг пройден.
  const idxNext =
    nextStep != null ? STEP_PROGRESS.indexOf(nextStep) : -1;
  // idxNext === -1 → null или незнакомый шаг (например, при ошибке
  // загрузки state). Безопаснее ничего не блокировать, чем зря палить
  // механику возможность пульта.
  const toggleKeyDisabled = idxNext > IDX_AFTER_SELFIE;
  const locksDisabled = idxNext > IDX_GUIDE;

  // Производное состояние: после take_key ключ объективно скрыт,
  // даже если локальный issued ещё не обновился из событий;
  // аналогично locked — после close_locks замки закрыты.
  const effectiveIssued = toggleKeyDisabled ? false : issued;
  const effectiveLocked = locksDisabled ? true : locked;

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

// Тактильный отклик пульта.
//
// Канала два, и оба вызываются всегда — они не дублируют друг друга,
// потому что отрабатывают разные среды:
//
// 1) **RN-мост** (`window.ReactNativeWebView.postMessage`). Нужен, когда
//    страница открыта в нашем azv-native WebView — это единственный
//    способ получить вибрацию на iOS, у Safari Web Vibration API не
//    реализован. Нативная часть слушает `action: "haptic"` и дёргает
//    `expo-haptics` с подходящим стилем (Light/Medium/Heavy).
//
// 2) **Web Vibration API** (`navigator.vibrate`). Работает на Android
//    Chrome/Firefox/WebView; на iOS Safari вернёт undefined — игнор.
//
// Параллельный вызов безопасен: в RN-обёртке #2 либо проигнорируется
// браузером, либо легонько добавится поверх expo-haptics; в обычном
// мобильном Chrome RN-канал отсутствует, отрабатывает только #2.
type HapticIntensity = "light" | "medium" | "heavy";

function triggerHaptic(command: ManualCommand): void {
  if (typeof window === "undefined") return;

  const intensity: HapticIntensity =
    command === "close_locks"
      ? "heavy"
      : command === "open_locks"
        ? "medium"
        : /* give_key / take_key */ "light";

  // (1) RN-мост — основной канал, в т.ч. на iOS.
  try {
    window.ReactNativeWebView?.postMessage(
      JSON.stringify({ action: "haptic", data: { intensity } }),
    );
  } catch {
    /* postMessage не должен бросать, но на всякий — игнор. */
  }

  // (2) Web Vibration API — Android-fallback. Паттерны под intensity.
  const vibrate = navigator.vibrate?.bind(navigator);
  if (!vibrate) return;
  const pattern: number | number[] =
    intensity === "heavy" ? [25, 50, 25] : intensity === "medium" ? 30 : 18;
  try {
    vibrate(pattern);
  } catch {
    /* iOS Safari может бросить SecurityError вне user-gesture — игнор. */
  }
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
