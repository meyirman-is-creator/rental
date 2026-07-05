import { getAccessToken, getRefreshToken } from "@/entities/auth/session";
import { openExternalUrl } from "@/shared/lib/native-bridge";
import {
  buildPayForteUrl,
  type PayForteLang,
} from "./build-pay-forte-url";

export interface LaunchForteTopupArgs {
  /** Сумма пополнения в тенге (целое). */
  amount: number;
  /** Куда вернуть пользователя после успешной оплаты. Абсолютный или относительный URL. */
  returnUrl?: string;
  /** Язык интерфейса Forte iframe. По умолчанию — `ru`. */
  language?: PayForteLang;
  /** Промо-код (если применяется скидка). */
  promoCode?: string;
}

/**
 * Открывает Forte-пополнение в системном браузере (Chrome / Safari):
 *   1) собирает URL `/pay/forte?access_token=…&refresh_token=…&amount=…`,
 *   2) прокидывает юзера в системный браузер через `openExternalUrl`.
 *
 * Причина Chrome, а не WebView: 3DS-редиректы банков после Forte
 * (halyk, kaspi, БЦК и т.п.) уходят на неизвестные домены — WebView с
 * фиксированным whitelist их отфутболивает в браузер и сессия рвётся.
 * Chrome же обрабатывает всю цепочку без разрывов.
 *
 * Возвращает `false`, если нет access-token (юзер не залогинен) —
 * в этом случае вызывающая сторона должна показать сообщение об ошибке.
 */
export function launchForteTopup(args: LaunchForteTopupArgs): boolean {
  if (typeof window === "undefined") return false;

  const accessToken = getAccessToken();
  if (!accessToken) {
    console.error("[launchForteTopup] no access token — user not authorized");
    return false;
  }

  const url = buildPayForteUrl({
    amount: args.amount,
    accessToken,
    refreshToken: getRefreshToken(),
    returnUrl: args.returnUrl,
    language: args.language,
    promoCode: args.promoCode,
  });

  openExternalUrl(url);
  return true;
}
