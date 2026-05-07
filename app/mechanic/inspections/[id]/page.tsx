import { MechanicInspectionDetailPage } from "@/page-layers/mechanic/inspection-detail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MechanicInspectionDetailRoute({
  params,
}: PageProps) {
  const { id } = await params;
  return <MechanicInspectionDetailPage inspectionId={id} />;
}
