import { ClientTripDetailPage } from "@/page-layers/client/trips/detail";

interface PageProps {
  params: Promise<{ tripId: string }>;
}

export default async function ClientMyTripDetailRoute({ params }: PageProps) {
  const { tripId } = await params;
  return <ClientTripDetailPage tripId={tripId} />;
}
