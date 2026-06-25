// Селекторы over redux-state клиентской аренды v2. Все принимают
// корневой state с подключённым reducer'ом `clientRentV2`.

import type { RentalState } from "./types";

interface RootWithRent {
  clientRentV2: {
    byId: Record<string, RentalState>;
    pendingById: Record<string, boolean>;
    errorById: Record<string, string | null>;
  };
}

export const selectRentState =
  (rentalId: string) =>
  (s: RootWithRent): RentalState | undefined =>
    s.clientRentV2.byId[rentalId];

export const selectRentPending =
  (rentalId: string) =>
  (s: RootWithRent): boolean =>
    !!s.clientRentV2.pendingById[rentalId];

export const selectRentError =
  (rentalId: string) =>
  (s: RootWithRent): string | null =>
    s.clientRentV2.errorById[rentalId] ?? null;
