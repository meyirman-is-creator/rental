import { MechanicCarDetailPage } from "@/page-layers/mechanic/car-detail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MechanicCarDetailRoute({ params }: PageProps) {
  const { id } = await params;
  return <MechanicCarDetailPage carId={id} />;
}
