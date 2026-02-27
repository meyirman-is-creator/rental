import { gql } from "graphql-request";
import { gqlClient } from "@/shared/api/graphql-client";

const AVAILABLE_VEHICLES = gql`
  query AvailableVehicles($limit: Int, $offset: Int) {
    availableVehicles(limit: $limit, offset: $offset) {
      id
      imei
      plateNumber
      brand
      model
      year
      color
      autoClass
      fuelType
      bodyType
      transmission
      driveType
      engineVolume
      seats
      status
      lat
      lon
      speed
      fuelLevel
      mileage
      engineOn
      pricePerMinute
      pricePerHour
      pricePerDay
      openFee
      photos
      rating
    }
  }
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface AvailableVehiclesResponse {
  availableVehicles: Record<string, unknown>[];
}

export async function fetchAvailableVehicles(
  limit = 200,
  offset = 0,
): Promise<Record<string, unknown>[]> {
  const data = await gqlClient.request<AvailableVehiclesResponse>(
    AVAILABLE_VEHICLES,
    { limit, offset },
  );
  return data.availableVehicles;
}
