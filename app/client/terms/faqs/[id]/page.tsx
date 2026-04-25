import { ClientFaqDetailPage } from "@/page-layers/client/terms";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ClientFaqDetailRoute({ params }: PageProps) {
  const { id } = await params;
  return <ClientFaqDetailPage id={id} />;
}
