import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const ME_CACHE_KEY = "azv_me_cache";
const RENT_LANDED_KEY = "azv_rent_landed";

export default async function Home() {
  const store = await cookies();
  const raw = store.get(ME_CACHE_KEY)?.value;
  let role: string | null = null;
  let activeRentalId: string | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as {
        role?: string | null;
        activeRentalId?: string | null;
      };
      role = parsed.role ?? null;
      activeRentalId = parsed.activeRentalId ?? null;
    } catch {
      role = null;
    }
  }

  if ((role ?? "").toLowerCase() === "mechanic") {
    redirect("/mechanic/vehicles/map");
  }

  // Клиент с активной арендой: при первом входе (пока session cookie
  // `azv_rent_landed` не совпадает с текущей арендой) ведём на пульт
  // управления. Дальше по сессии — на список поездок /client/trips.
  if (activeRentalId) {
    const landed = store.get(RENT_LANDED_KEY)?.value;
    if (landed === activeRentalId) {
      redirect("/client/trips");
    }
    redirect(`/client/rent/${activeRentalId}`);
  }

  redirect("/client/vehicles/map");
}
