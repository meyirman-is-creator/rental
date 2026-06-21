// Контракт `GET /api/v2/mechanic-inspections/{id}/route` для пульта IN_USE.
// Бэк теперь отдаёт активный трек с окном [start, now()] (см. v3 P1-4),
// поэтому виджет route-sheet работает прямо во время осмотра.

export interface RouteCoordinate {
  lat: number;
  lon: number;
  timestamp: number;
  altitude: number;
}

export interface RouteDay {
  date: string;
  dayIndex: number;
  coordinates: RouteCoordinate[];
  pointsCount: number;
}

export interface RouteSummary {
  totalPoints: number;
  daysCount: number;
  durationOver24h: boolean;
  startLatitude: number | null;
  startLongitude: number | null;
  endLatitude: number | null;
  endLongitude: number | null;
  fuelStart: string | null;
  fuelEnd: string | null;
}

export interface InspectionRoute {
  inspectionId: string;
  available: boolean;
  summary: RouteSummary;
  days: RouteDay[];
}
