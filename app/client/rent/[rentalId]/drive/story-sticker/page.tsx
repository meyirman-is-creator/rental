import { ClientRentStoryStickerPage } from "@/page-layers/client/rent/story-sticker";

interface Props {
  params: Promise<{ rentalId: string }>;
}

// /client/rent/[rentalId]/drive/story-sticker
//
// Отдельный роут, не встраиваем в /drive: у /drive нет своего page.tsx —
// он специально 404, чтобы status-router на /client/rent/[rentalId]
// сам решал, куда пустить юзера. Story-sticker — sibling-роут внутри
// /drive/, чтобы кнопка на drive-панели могла делать router.push сюда,
// а сам /client/rent/[rentalId]/drive остаётся невалидным без rentalId.
export default async function Page({ params }: Props) {
  const { rentalId } = await params;
  return <ClientRentStoryStickerPage rentalId={rentalId} />;
}
