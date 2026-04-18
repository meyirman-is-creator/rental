import { ClientMyCarDetailPage } from "@/page-layers/client/my-cars/detail";

interface PageProps {
  params: Promise<{ carId: string }>;
}

export default async function ClientMyCarDetailRoute({ params }: PageProps) {
  const { carId } = await params;
  return <ClientMyCarDetailPage carId={carId} />;
}
