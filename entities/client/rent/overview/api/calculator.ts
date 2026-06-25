import { authPostJson } from "@/entities/auth/session";
import { v2Url } from "../../flow/api/_url";
import type { CalculatorBody, CalculatorResponse } from "../model/types";

// POST /api/v2/rent/calculator
export function calculateTariff(
  body: CalculatorBody,
): Promise<CalculatorResponse> {
  return authPostJson<CalculatorResponse>(v2Url("/calculator"), body);
}
