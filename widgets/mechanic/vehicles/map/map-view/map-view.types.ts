export interface MechanicMapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
}

export const MECHANIC_MAP_DEFAULT_VIEW_STATE: MechanicMapViewState = {
  longitude: 76.8512,
  latitude: 43.222,
  zoom: 12,
};

export const MECHANIC_MAP_ZOOM = {
  MIN: 9,
  MAX: 18,
  DEFAULT: 12,
  CAR_FOCUS: 15,
} as const;

export const MECHANIC_MAP_BOUNDS: [[number, number], [number, number]] = [
  [75, 42],
  [79, 44],
];
