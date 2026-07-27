import { ClientProfileReuploadDocumentPage } from "@/page-layers/client/profile/edit/[documentKey]";

export default async function Page({
  params,
}: {
  params: Promise<{ documentKey: string }>;
}) {
  const { documentKey } = await params;
  return <ClientProfileReuploadDocumentPage documentKey={documentKey} />;
}
