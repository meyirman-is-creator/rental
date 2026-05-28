import { ClientVehicleDetailPage } from "@/page-layers/client/vehicles/detail";

interface PageProps {
  params: Promise<{ carId: string }>;
}

export default async function ClientVehicleDetailRoute({ params }: PageProps) {
  const { carId } = await params;
  return <ClientVehicleDetailPage carId={carId} />;
}
