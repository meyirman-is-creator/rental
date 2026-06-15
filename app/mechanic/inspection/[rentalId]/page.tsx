import { ActiveInspectionPage } from "@/page-layers/mechanic/inspection/active";

interface PageProps {
  params: Promise<{ rentalId: string }>;
}

// /mechanic/inspection/{rentalId} — обзорная карточка активного осмотра:
// фото, инфо, отзыв предыдущего арендатора, фото до/после, 2ГИС и CTA
// в пошаговый pipeline (/{rentalId}/flow).
export default async function MechanicInspectionActiveRoute({
  params,
}: PageProps) {
  const { rentalId } = await params;
  return <ActiveInspectionPage rentalId={rentalId} />;
}
