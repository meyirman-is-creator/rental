import { RentFlow } from "@/page-layers/client/rent/flow";

interface Props {
  params: Promise<{ rentalId: string }>;
}

// /client/rent/[id]/flow — пошаговый степпер.
// При IN_USE && next_step == null контейнер сам редиректит на /[id] (Drive).
export default async function Page({ params }: Props) {
  const { rentalId } = await params;
  return <RentFlow rentalId={rentalId} />;
}
