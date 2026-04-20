import { ClientTripDetailPage } from "@/page-layers/client/my-cars/trip-detail";

interface PageProps {
  params: Promise<{ carId: string; tripId: string }>;
}

export default async function ClientTripDetailRoute({ params }: PageProps) {
  const { carId, tripId } = await params;
  return <ClientTripDetailPage carId={carId} tripId={tripId} />;
}
