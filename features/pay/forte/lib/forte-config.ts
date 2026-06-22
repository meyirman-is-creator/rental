// Лимиты пополнения, совпадают с серверной валидацией в
// `app/api_v2/payments/router.py::v2_create_topup`.
export const FORTE_LIMITS = {
  min: 100,
  max: 500_000,
} as const;
