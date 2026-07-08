import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/shared/lib/store";
import type { Car } from "./types";

export const selectVehicles = (state: RootState) => state.vehicles.vehicles;
export const selectVehiclesConnected = (state: RootState) =>
  state.vehicles.isConnected;
export const selectVehiclesLastUpdated = (state: RootState) =>
  state.vehicles.lastUpdated;

const selectShowcaseBaseById = (state: RootState) =>
  state.vehicles.showcase.baseById;
const selectShowcaseOrderIds = (state: RootState) =>
  state.vehicles.showcase.orderIds;
const selectShowcaseLiveById = (state: RootState) =>
  state.vehicles.showcase.liveById;

export const selectShowcaseVehicles = createSelector(
  [selectShowcaseBaseById, selectShowcaseOrderIds, selectShowcaseLiveById],
  (baseById, orderIds, liveById): Car[] => {
    const result: Car[] = [];
    for (const id of orderIds) {
      const base = baseById[id];
      if (!base) continue;
      const live = liveById[id];
      result.push({
        id: base.id,
        name: base.name,
        plate_number: base.plate_number,
        latitude: live?.latitude ?? null,
        longitude: live?.longitude ?? null,
        course: live?.course ?? null,
        fuel_level: live?.fuel_level ?? base.fuel_level ?? null,
        price_per_minute: base.price_per_minute,
        price_per_hour: base.price_per_hour,
        price_per_day: base.price_per_day,
        minutes_tariff_enabled: base.minutes_tariff_enabled,
        hourly_tariff_enabled: base.hourly_tariff_enabled,
        hourly_min_hours: base.hourly_min_hours,
        engine_volume: null,
        year: base.year ?? 0,
        drive_type: null,
        transmission_type:
          (base.transmission_type as Car["transmission_type"]) ?? null,
        body_type: base.body_type,
        auto_class: (base.auto_class as Car["auto_class"]) ?? null,
        photos: base.photos,
        owner_id: null,
        current_renter_id: null,
        status: live?.status ?? base.status ?? "FREE",
        open_price: base.open_fee,
        owned_car: false,
        vin: null,
        color: base.color,
        description: base.description,
        rating: base.rating,
        chauffeur: base.chauffeur,
        is_new: base.is_new,
        rental_deadline:
          live?.rental_deadline ?? base.rental_deadline ?? null,
        show_on_client_map:
          live?.show_on_client_map ?? base.show_on_client_map,
        is_subscribed: base.is_subscribed,
        audio_url: base.audio_url ?? null,
      });
    }
    return result;
  },
);

export const selectShowcaseOrderCount = (state: RootState) =>
  state.vehicles.showcase.orderIds.length;
