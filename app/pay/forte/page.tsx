import { Suspense } from "react";
import { FortePayPage } from "@/page-layers/pay/forte";

export const dynamic = "force-dynamic";

export default function PayForteRoute() {
  return (
    <Suspense fallback={null}>
      <FortePayPage />
    </Suspense>
  );
}
