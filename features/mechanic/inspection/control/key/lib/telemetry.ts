import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";

export function deriveLocked(telemetry: InspectionTelemetry | null): boolean {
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
