import { Suspense } from "react";
import { PaySuccessPage } from "@/page-layers/pay/success";

export const dynamic = "force-dynamic";

export default function PaySuccessRoute() {
  return (
    <Suspense fallback={null}>
      <PaySuccessPage />
    </Suspense>
  );
}
