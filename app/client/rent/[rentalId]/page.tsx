import { RentStatusRouter } from "@/page-layers/client/rent/router";

interface Props {
  params: Promise<{ rentalId: string }>;
}

// /client/rent/[id] — status-router триады.
// RESERVED → Overview, IN_USE (без return_started_at) → Drive,
// иначе — редирект (см. RentStatusRouter).
export default async function Page({ params }: Props) {
  const { rentalId } = await params;
  return <RentStatusRouter rentalId={rentalId} />;
}
