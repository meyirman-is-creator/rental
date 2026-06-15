import { authPostJson } from "@/entities/auth/session";
import type { ManualCommand } from "../model/types";
import { v2Url } from "./_url";

// POST /api/v2/mechanic-inspections/{rental_id}/command
// Никакой смены статуса; только повторная постановка команды в очередь.
export interface CommandResult {
  queued: boolean;
  command: ManualCommand;
  sequence: string;
}

export function sendCommand(
  rentalId: string,
  payload: { command: ManualCommand },
): Promise<CommandResult> {
  return authPostJson<CommandResult>(v2Url(`/${rentalId}/command`), payload);
}
