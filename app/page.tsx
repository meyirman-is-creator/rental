import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const ME_CACHE_KEY = "azv_me_cache";

export default async function Home() {
  const store = await cookies();
  const raw = store.get(ME_CACHE_KEY)?.value;
  let role: string | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { role?: string | null };
      role = parsed.role ?? null;
    } catch {
      role = null;
    }
  }

  if ((role ?? "").toLowerCase() === "mechanic") {
    redirect("/mechanic/vehicles/map");
  }
  redirect("/client/vehicles/map");
}
