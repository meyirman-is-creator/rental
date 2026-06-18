import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";

export type CheckStatus = "ok" | "bad" | "unknown";

export interface VehicleCheck {
  key:
    | "engine"
    | "doors"
    | "windows"
    | "hood"
    | "trunk"
    | "handbrake"
    | "lights";
  status: CheckStatus;
  /**
   * i18n-ключ короткого пояснения (если есть, под BAD).
   * Без префикса namespace — caller добавит свой.
   */
  detailKey?: string;
  /**
   * Список затронутых элементов (напр. имена открытых дверей через
   * запятую). Прокидывается параметром `{values}` в `details.*`.
   */
  values?: string;
}

interface DoorSpec {
  openField: keyof InspectionTelemetry;
  labelKey: string;
}

const DOORS: DoorSpec[] = [
  { openField: "front_left_door_open", labelKey: "doorNames.frontLeft" },
  { openField: "front_right_door_open", labelKey: "doorNames.frontRight" },
  { openField: "rear_left_door_open", labelKey: "doorNames.rearLeft" },
  { openField: "rear_right_door_open", labelKey: "doorNames.rearRight" },
];

const WINDOWS: Array<{
  closedField: keyof InspectionTelemetry;
  labelKey: string;
}> = [
  { closedField: "front_left_window_closed", labelKey: "windowNames.frontLeft" },
  {
    closedField: "front_right_window_closed",
    labelKey: "windowNames.frontRight",
  },
  { closedField: "rear_left_window_closed", labelKey: "windowNames.rearLeft" },
  { closedField: "rear_right_window_closed", labelKey: "windowNames.rearRight" },
];

// Helper: вытаскивает значение поля как тристейт. Возвращает undefined
// если поле = null (нет данных). Это позволяет логике различать
// «нет данных» от «закрыто/открыто».
function tri(
  data: InspectionTelemetry,
  field: keyof InspectionTelemetry,
): boolean | undefined {
  const v = data[field] as boolean | null;
  return v == null ? undefined : v;
}

/**
 * Считает 7 проверок состояния машины. Если `data` = null или
 * available=false — все строки в unknown.
 */
export function computeChecks(
  data: InspectionTelemetry | null,
  translate: (key: string) => string,
): VehicleCheck[] {
  // Нет данных вообще
  if (!data || !data.available) {
    return (
      ["engine", "doors", "windows", "hood", "trunk", "handbrake", "lights"] as const
    ).map((key) => ({ key, status: "unknown" as CheckStatus }));
  }

  const checks: VehicleCheck[] = [];

  // 1. Двигатель и зажигание
  {
    const engine = tri(data, "is_engine_on");
    const ignition = tri(data, "is_ignition_on");
    if (engine === undefined && ignition === undefined) {
      checks.push({ key: "engine", status: "unknown" });
    } else if (engine === true || ignition === true) {
      checks.push({
        key: "engine",
        status: "bad",
        detailKey: engine ? "details.engineOn" : "details.ignitionOn",
      });
    } else {
      checks.push({ key: "engine", status: "ok" });
    }
  }

  // 2. Двери — все 4 закрыты и центральный замок заперт
  {
    const open = DOORS.map((d) => ({
      open: tri(data, d.openField),
      label: d.labelKey,
    }));
    const allKnown = open.every((d) => d.open !== undefined);
    const central = tri(data, "central_locks_locked");
    if (!allKnown && central === undefined) {
      checks.push({ key: "doors", status: "unknown" });
    } else {
      const openOnes = open.filter((d) => d.open === true);
      if (openOnes.length > 0) {
        checks.push({
          key: "doors",
          status: "bad",
          detailKey: "details.doorOpen",
          values: openOnes.map((d) => translate(d.label)).join(", "),
        });
      } else if (central === false) {
        checks.push({
          key: "doors",
          status: "bad",
          detailKey: "details.centralUnlocked",
        });
      } else {
        checks.push({ key: "doors", status: "ok" });
      }
    }
  }

  // 3. Окна
  {
    const states = WINDOWS.map((w) => ({
      closed: tri(data, w.closedField),
      label: w.labelKey,
    }));
    if (states.every((s) => s.closed === undefined)) {
      checks.push({ key: "windows", status: "unknown" });
    } else {
      const openOnes = states.filter((s) => s.closed === false);
      if (openOnes.length > 0) {
        checks.push({
          key: "windows",
          status: "bad",
          detailKey: "details.windowOpen",
          values: openOnes.map((s) => translate(s.label)).join(", "),
        });
      } else {
        checks.push({ key: "windows", status: "ok" });
      }
    }
  }

  // 4. Капот
  {
    const hood = tri(data, "is_hood_open");
    if (hood === undefined) {
      checks.push({ key: "hood", status: "unknown" });
    } else if (hood === true) {
      checks.push({ key: "hood", status: "bad", detailKey: "details.hoodOpen" });
    } else {
      checks.push({ key: "hood", status: "ok" });
    }
  }

  // 5. Багажник
  {
    const trunk = tri(data, "is_trunk_open");
    if (trunk === undefined) {
      checks.push({ key: "trunk", status: "unknown" });
    } else if (trunk === true) {
      checks.push({
        key: "trunk",
        status: "bad",
        detailKey: "details.trunkOpen",
      });
    } else {
      checks.push({ key: "trunk", status: "ok" });
    }
  }

  // 6. Ручник
  {
    const hb = tri(data, "is_handbrake_on");
    if (hb === undefined) {
      checks.push({ key: "handbrake", status: "unknown" });
    } else if (hb === false) {
      checks.push({
        key: "handbrake",
        status: "bad",
        detailKey: "details.handbrakeOff",
      });
    } else {
      checks.push({ key: "handbrake", status: "ok" });
    }
  }

  // 7. Фары
  {
    const on = tri(data, "are_lights_on");
    const autoMode = tri(data, "is_light_auto_mode_on");
    if (on === undefined) {
      checks.push({ key: "lights", status: "unknown" });
    } else if (on === true && autoMode !== true) {
      checks.push({
        key: "lights",
        status: "bad",
        detailKey: "details.lightsOn",
      });
    } else {
      checks.push({ key: "lights", status: "ok" });
    }
  }

  return checks;
}

/** Сводный статус карточки: ok / warn (X плохих) / loading / unavailable. */
export function summarize(
  data: InspectionTelemetry | null,
  loading: boolean,
): { kind: "ok" | "warn" | "loading" | "unavailable"; badCount: number } {
  if (loading && !data) return { kind: "loading", badCount: 0 };
  if (!data || !data.available) {
    return { kind: "unavailable", badCount: 0 };
  }
  const checks = computeChecks(data, (k) => k);
  const badCount = checks.filter((c) => c.status === "bad").length;
  return {
    kind: badCount > 0 ? "warn" : "ok",
    badCount,
  };
}
