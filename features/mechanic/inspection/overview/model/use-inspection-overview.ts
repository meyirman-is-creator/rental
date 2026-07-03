"use client";

import { useFleetVehicle } from "@/entities/mechanic/vehicle";
import {
  useInspectionOverviewData,
  type InspectionOverviewCar as EntityCar,
  type InspectionOverviewLastRental as EntityLastRental,
  type InspectionOverviewLastRenter as EntityLastRenter,
  type InspectionOverviewStatus,
} from "@/entities/mechanic/inspection/overview";
import type { NextStep } from "@/entities/mechanic/inspection/flow";
import type {
  FleetRenter,
  FleetVehicle,
  LastRental,
} from "@/entities/mechanic/vehicle";

export interface InspectionOverviewCoords {
  lat: number;
  lon: number;
}

// Используем полную сущность из entities — карточка машины нужна не
// только для слайдера, но и для пре-филла HTML-шаблонов договоров
// (`ContractCarData` в `ContractViewer` ждёт year/bodyType/vin/color/
// insurancePolicyNumber).
export type InspectionOverviewCar = EntityCar;
/** Полные данные арендатора из overview — нужны для пре-филла договоров. */
export type InspectionOverviewRenter = EntityLastRenter;

export interface InspectionOverviewLite {
  status: InspectionOverviewStatus;
  nextStep: NextStep | null;
  car: InspectionOverviewCar;
  coords: InspectionOverviewCoords | null;
  /** Адаптировано к FleetRenter, чтобы LastRenterReview не разводил типов. */
  lastRenter: FleetRenter | null;
  /** Полный renter из /overview (camelCase) — нужен `ContractViewer`'у
   *  на пульте, чтобы подставить `digitalSignature`/`firstName`/... в
   *  HTML-шаблон акта. null до загрузки. */
  lastRenterRaw: InspectionOverviewRenter | null;
  /** Адаптировано к LastRental по той же причине. */
  lastRental: LastRental | null;
  photosBefore: string[];
  photosAfter: string[];
  /** Из fleet-снимка (если машина в кэше); null — нет данных. */
  fleetVehicle: FleetVehicle | null;
  fuelLevel: number | null;
  openPrice: number | null;
  acceptedAt: string | null;
  startedAt: string | null;
  inspectionLimitSeconds: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// Единый источник правды для overview-страницы.
//
// До рефакторинга страница дёргала три ручки:
//   /api/v2/mechanic-inspections/{id}/state    — live status/checklist
//   /api/v2/mechanic-inspections/{id}          — car/photos/contracts
//   /api/v2/mechanic-inspections/my-active     — last_renter/last_rental/timer
// Сейчас один: `/{id}/overview` через `entities/.../overview`.
// Поля checklist/contracts остаются у flow-страницы (там зовётся
// `/state`).
//
// fleet-снимок оставляем как «дешёвый enrichment» — он уже лежит в
// Redux и приносит топливо/openPrice, которых нет в `/overview`
// (и нет смысла тянуть: WS-обновляемые поля fleet'а живут отдельно).
export function useInspectionOverview(rentalId: string): InspectionOverviewLite {
  const { data, loading, error, refetch } =
    useInspectionOverviewData(rentalId);
  const fleetVehicle = useFleetVehicle(data?.car.id ?? null);

  if (!data) {
    return {
      status: "PENDING",
      nextStep: null,
      car: {
        id: "",
        name: "",
        plateNumber: null,
        photos: [],
        year: null,
        bodyType: null,
        vin: null,
        color: null,
        insurancePolicyNumber: null,
      },
      coords: null,
      lastRenter: null,
      lastRenterRaw: null,
      lastRental: null,
      photosBefore: [],
      photosAfter: [],
      fleetVehicle: null,
      fuelLevel: null,
      openPrice: null,
      acceptedAt: null,
      startedAt: null,
      inspectionLimitSeconds: 5400,
      loading,
      error,
      refetch,
    };
  }

  return {
    status: data.status,
    nextStep: (data.nextStep ?? null) as NextStep | null,
    car: data.car,
    coords: data.coords
      ? { lat: data.coords.latitude, lon: data.coords.longitude }
      : null,
    lastRenter: adaptRenter(data.lastRenter),
    lastRenterRaw: data.lastRenter,
    lastRental: adaptRental(data.lastRental),
    photosBefore: data.lastRental?.photosBefore ?? [],
    photosAfter: data.lastRental?.photosAfter ?? [],
    fleetVehicle,
    fuelLevel: fleetVehicle?.fuelLevel ?? null,
    openPrice: fleetVehicle?.openPrice ?? null,
    acceptedAt: data.acceptedAt,
    startedAt: data.startedAt,
    inspectionLimitSeconds: data.inspectionLimitSeconds,
    loading,
    error,
    refetch,
  };
}

// Адаптация camelCase-схемы из entities/.../overview в `FleetRenter`
// (тот же шейп, что у fleet-снимка) — чтобы `LastRenterReview` не
// зависел от того, откуда пришёл renter.
function adaptRenter(src: EntityLastRenter | null): FleetRenter | null {
  if (!src) return null;
  return {
    id: src.id,
    firstName: src.firstName,
    lastName: src.lastName,
    middleName: src.middleName,
    phoneNumber: src.phoneNumber,
    selfieUrl: src.selfieUrl,
    tariff: src.tariff,
    rentalId: null,
    photosBefore: [],
    photosAfter: [],
  };
}

function adaptRental(src: EntityLastRental | null): LastRental | null {
  if (!src) return null;
  return {
    endAt: src.endAt,
    rentalType: null,
    rating: src.rating,
    reviewComment: src.reviewComment,
    photosBefore: src.photosBefore,
    photosAfter: src.photosAfter,
  };
}
