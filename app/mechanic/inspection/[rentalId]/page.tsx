import { InspectionStatusRouter } from "@/page-layers/mechanic/inspection/router";

interface PageProps {
  params: Promise<{ rentalId: string }>;
}

// `/mechanic/inspection/{rentalId}` — status-роутер.
//
// PENDING            → Overview (карточка осмотра + CTA в /flow)
// IN_USE             → Control  (пульт механика)
// COMPLETED|CANCELLED → редирект на /mechanic/vehicles/list
//
// Бэк V2 единообразно отдаёт публичный статус во всех ручках
// (см. `inspection_public_status`). Роутер опирается на `/overview`
// (тот же запрос, что используется самой overview-страницей — не
// прибавляет лишних round-trip'ов).
export default async function MechanicInspectionRoute({ params }: PageProps) {
  const { rentalId } = await params;
  return <InspectionStatusRouter rentalId={rentalId} />;
}
