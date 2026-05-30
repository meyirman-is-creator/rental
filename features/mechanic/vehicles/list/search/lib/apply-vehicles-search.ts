import type { FleetVehicle } from "@/entities/mechanic/vehicle";

export function applyVehiclesSearch(
  vehicles: FleetVehicle[],
  query: string,
): FleetVehicle[] {
  const q = query.trim().toLowerCase();
  if (!q) return vehicles;
  return vehicles.filter((v) => {
    const name = (v.name ?? "").toLowerCase();
    const plate = (v.plateNumber ?? "").toLowerCase();
    return name.includes(q) || plate.includes(q);
  });
}
