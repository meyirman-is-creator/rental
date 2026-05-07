export interface MechanicCar {
  id: string;
  plate: string | null;
  model: string | null;
  brand: string | null;
  vin: string | null;
  latitude: number | null;
  longitude: number | null;
  fuelLevel: number | null;
  mileage: number | null;
  needsInspection: boolean;
  lastInspectionAt: string | null;
  photoUrl: string | null;
}
