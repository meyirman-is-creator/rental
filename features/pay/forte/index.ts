// API живёт в entities (FSD-конвенция: сетевые вызовы — на entities-уровне).
// Реэкспорт нужен, чтобы потребители могли импортировать всё одним пакетом.
export {
  createTopup,
  checkPayment,
  type CreateTopupRequest,
  type CreateTopupResponse,
  type CheckPaymentResponse,
  type CheckPaymentStatus,
} from "@/entities/pay/forte";

export {
  FORTE_BEGATEWAY_SDK_URL,
  FORTE_CHECKOUT_URL,
  FORTE_LIMITS,
  convertToMinorUnits,
  getFortePublicKey,
  isForteProduction,
  isForteTestMode,
} from "./lib/forte-config";

export {
  clearPendingTopup,
  readPendingTopup,
  writePendingTopup,
  type PendingTopup,
} from "./lib/pending-topup";

export { useFortePayment, type ForteCloseStatus } from "./model/use-forte-payment";
