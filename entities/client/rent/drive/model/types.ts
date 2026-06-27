// Контракт для GET /api/v2/rent/{id}/telemetry и /route.
// Эндпоинты планируются в CP2b — здесь только типы для будущего polling-хука.

export interface RentTelemetry {
  available: boolean;
  ok: boolean;
  errors: string[];

  is_engine_on: boolean | null;
  is_ignition_on: boolean | null;
  is_hood_open: boolean | null;
  is_trunk_open: boolean | null;

  front_right_door_open: boolean | null;
  front_left_door_open: boolean | null;
  rear_left_door_open: boolean | null;
  rear_right_door_open: boolean | null;

  central_locks_locked: boolean | null;

  is_handbrake_on: boolean | null;
  are_lights_on: boolean | null;
  /** true = в режиме AUTO, фары горят сами по тёмному времени.
   *  Если на машине AUTO — `are_lights_on=true` это OK. */
  is_light_auto_mode_on: boolean | null;

  front_left_window_closed: boolean | null;
  front_right_window_closed: boolean | null;
  rear_left_window_closed: boolean | null;
  rear_right_window_closed: boolean | null;
}

export interface RentRoutePoint {
  latitude: number;
  longitude: number;
  ts: string;
  speed: number | null;
}

export interface RentRoute {
  points: RentRoutePoint[];
  total_meters: number;
  total_seconds: number;
  fuel_start: number | null;
  fuel_end: number | null;
}

export type RentCommand =
  | "open_locks"
  | "close_locks"
  | "give_key"
  | "take_key"
  | "honk";
