import { InspectionFlow } from "@/page-layers/mechanic/inspection/flow";

interface PageProps {
  params: Promise<{ rentalId: string }>;
}

export default async function MechanicInspectionRoute({ params }: PageProps) {
  const { rentalId } = await params;
  return <InspectionFlow rentalId={rentalId} />;
}
