import { authFetch } from "@/entities/auth/session";
import { readFastApiError } from "@/shared/network";
import { v2Url } from "./_url";

// GET /api/v2/mechanic-inspections/{rental_id}/contracts/{contract_type}
// Бэк возвращает заполненный HTML договора как attachment. Тащим как
// строку и кидаем в <iframe srcDoc>; снаружи срабатывает auth-refresh.
export async function getContractHtml(
  rentalId: string,
  contractType:
    | "rental_main_contract"
    | "appendix_7_1"
    | "appendix_7_2",
): Promise<string> {
  const res = await authFetch(v2Url(`/${rentalId}/contracts/${contractType}`));
  if (!res.ok) throw new Error(await readFastApiError(res));
  return res.text();
}
