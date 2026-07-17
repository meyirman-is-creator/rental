import { ClientRentStoryCardPage } from "@/page-layers/client/rent/story-card";

interface Props {
  params: Promise<{ rentalId: string }>;
}

// /client/rent/[rentalId]/drive/story-sticker
//
// URL исторический (кнопка на drive-панели уже сюда линкуется), внутри
// теперь новая story-card фича: фото-фон + виджеты. Старый page-layer
// story-sticker пока лежит рядом до полного закрытия кейсов новой
// фичей — снесём отдельным PR.
export default async function Page({ params }: Props) {
  const { rentalId } = await params;
  return <ClientRentStoryCardPage rentalId={rentalId} />;
}
