export interface CarPosition {
  i: string;
  la: number;
  lo: number;
  c: number | null;
  s: number | null;
  st: string | null;
  /** rental_deadline ISO — присутствует только для машин в IN_USE */
  d?: string | null;
  /**
   * fuel_level (0–100). Для ДВС — остаток топлива, для электро — заряд
   * батареи. null / отсутствие = телеметрии нет.
   */
  f?: number | null;
  /** На случай, если бэкенд шлёт полное имя. */
  fuel_level?: number | null;
  /** show_on_client_map — короткий ключ */
  m?: boolean | null;
  /** show_on_client_map — на случай, если бэкенд шлёт полное имя */
  show_on_client_map?: boolean | null;
}

export interface CarPositionsMessage {
  type: "car_positions";
  data: {
    t: string;
    cars: CarPosition[];
  };
  timestamp: string;
}

export interface PongMessage {
  type: "pong";
  timestamp: string;
}

export type CarPositionsServerMessage = CarPositionsMessage | PongMessage;

export type CarPositionsSocketStatus = "connecting" | "open" | "disconnected";
