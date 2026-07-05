export type PayForteLang = "ru" | "kz" | "en";

export interface BuildPayForteUrlArgs {
  /** Сумма пополнения в тенге (целое). */
  amount: number;
  /** JWT access token — восстанавливается в cookie на /pay/forte. */
  accessToken: string;
  /** JWT refresh token (опционально — если фронт хочет разрешить рефреш из Chrome). */
  refreshToken?: string | null;
  /** Куда вернуть пользователя после успешной оплаты. Абсолютный или относительный URL. */
  returnUrl?: string;
  /** Язык интерфейса Forte iframe. */
  language?: PayForteLang;
  /** Промо-код, если применяется скидка. */
  promoCode?: string;
  /** База URL для /pay/forte. По умолчанию — window.location.origin. */
  origin?: string;
}

/**
 * Собирает абсолютный URL публичной страницы `/pay/forte` в azv-client.
 * Токены пробрасываются через query — Chrome живёт в отдельной сессии,
 * cookies WebView сюда не долетают.
 */
export function buildPayForteUrl(args: BuildPayForteUrlArgs): string {
  const {
    amount,
    accessToken,
    refreshToken,
    returnUrl,
    language = "ru",
    promoCode,
    origin,
  } = args;

  const base = (origin ?? window.location.origin).replace(/\/+$/, "");
  const url = new URL(`${base}/pay/forte`);

  url.searchParams.set("access_token", accessToken);
  if (refreshToken) url.searchParams.set("refresh_token", refreshToken);
  url.searchParams.set("amount", String(amount));
  url.searchParams.set("lang", language);
  if (promoCode) url.searchParams.set("promo_code", promoCode);
  if (returnUrl) url.searchParams.set("return_url", returnUrl);

  return url.toString();
}
