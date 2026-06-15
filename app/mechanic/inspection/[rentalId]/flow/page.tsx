import { InspectionFlow } from "@/page-layers/mechanic/inspection/flow";

interface PageProps {
  params: Promise<{ rentalId: string }>;
}

// /mechanic/inspection/{rentalId}/flow — пошаговый pipeline осмотра
// (контракты → фото → start → фото → акт возврата → complete).
// Сам overview-экран рендерится по `/mechanic/inspection/{rentalId}`
// и ведёт сюда primary-кнопкой «Продолжить осмотр».
export default async function MechanicInspectionFlowRoute({
  params,
}: PageProps) {
  const { rentalId } = await params;
  return <InspectionFlow rentalId={rentalId} />;
}
