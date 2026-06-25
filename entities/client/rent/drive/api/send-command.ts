import { authPostJson } from "@/entities/auth/session";
import { v2Url } from "../../flow/api/_url";
import type { RentalState } from "../../flow/model/types";
import type { RentCommand } from "../model/types";

// POST /api/v2/rent/{rental_id}/command — ручная команда из Drive.
// На бэке доступны только open_locks / close_locks для клиента в езде.
export function sendRentCommand(
  rentalId: string,
  command: RentCommand,
): Promise<RentalState> {
  return authPostJson<RentalState>(
    v2Url(`/${rentalId}/command`),
    { command },
  );
}
