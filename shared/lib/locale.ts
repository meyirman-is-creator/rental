import { type Locale, locales, defaultLocale } from "@/i18n/config";

export const LOCALE_COOKIE_KEY = "locale";
/**
 * Маркер «пользователь выбрал язык руками, не перезаписывать автодетектом».
 * Отдельный флаг, потому что сервер видит только значение cookie `locale`
 * и по нему не может отличить ручной выбор от предыдущего автодетекта.
 */
export const LOCALE_MANUAL_FLAG_KEY = "locale_manual";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Fallback для авто-детекта из Accept-Language: если язык телефона/браузера
 * не входит в поддерживаемые (ru / en / kz / zh), приложение по-английски.
 * Отдельно от `defaultLocale` (он остаётся ru для legacy-путей, где детект
 * невозможен), чтобы новых пользователей встречать нейтральным en.
 */
export const AUTO_LOCALE_FALLBACK: Locale = "en";

export function getStoredLocale(): Locale {
  if (typeof document === "undefined") return defaultLocale;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${LOCALE_COOKIE_KEY}=`));
  const value = match?.split("=")[1];
  return locales.includes(value as Locale) ? (value as Locale) : defaultLocale;
}

/**
 * Есть ли ручной выбор языка. UI использует, чтобы показать/спрятать
 * кнопку «сбросить на язык системы»: если пользователь ничего не менял,
 * приложение и так следует за системой — сбрасывать нечего.
 */
export function hasManualLocaleChoice(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((c) => c.startsWith(`${LOCALE_MANUAL_FLAG_KEY}=`));
}

/**
 * Ручной выбор языка. Пишем и значение, и флаг `locale_manual` — последний
 * говорит middleware'у «не трогай, юзер выбрал сам». Оба cookie — годовые:
 * пока флаг жив, автодетект отключён.
 */
export function setLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE_KEY}=${locale};path=/;max-age=${LOCALE_COOKIE_MAX_AGE}`;
  document.cookie = `${LOCALE_MANUAL_FLAG_KEY}=1;path=/;max-age=${LOCALE_COOKIE_MAX_AGE}`;
  window.location.reload();
}

/**
 * Отменить ручной выбор и вернуться к автодетекту из языка системы.
 * Стираем флаг и само значение — на следующем запросе middleware прочитает
 * `Accept-Language` и подставит актуальный язык телефона.
 */
export function resetLocaleToAuto() {
  document.cookie = `${LOCALE_MANUAL_FLAG_KEY}=;path=/;max-age=0`;
  document.cookie = `${LOCALE_COOKIE_KEY}=;path=/;max-age=0`;
  window.location.reload();
}

/**
 * Маппинг одного BCP47-тэга (`en-US`, `kk-KZ`, `zh-Hant-HK`, `ru`) на нашу
 * `Locale`. Смотрим только primary subtag: `en-*` → en, `zh-*` → zh и т.д.
 * ISO-код казахского — `kk`; в приложении используется `kz`, поэтому оба
 * варианта считаются валидными для казахского.
 */
function matchLanguageTag(tag: string): Locale | null {
  const primary = tag.trim().toLowerCase().split("-")[0];
  if (primary === "ru") return "ru";
  if (primary === "en") return "en";
  if (primary === "kk" || primary === "kz") return "kz";
  if (primary === "zh") return "zh";
  return null;
}

/**
 * Парсит HTTP-заголовок `Accept-Language` (`en-US,en;q=0.9,ru;q=0.8`) и
 * возвращает первую поддерживаемую локаль в порядке убывания q-приоритета.
 * Если ни один тэг не мапится на ru/en/kz/zh — возвращает
 * `AUTO_LOCALE_FALLBACK` (en).
 */
export function detectLocaleFromAcceptLanguage(
  header: string | null | undefined,
): Locale {
  if (!header) return AUTO_LOCALE_FALLBACK;
  const ranked = header
    .split(",")
    .map((raw) => {
      const [tag, ...params] = raw.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return { tag, q: Number.isFinite(q) ? q : 0 };
    })
    .filter((e) => e.tag)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const matched = matchLanguageTag(tag);
    if (matched) return matched;
  }
  return AUTO_LOCALE_FALLBACK;
}

export const LOCALE_LABELS: Record<Locale, string> = {
  ru: "Русский",
  kz: "Қазақша",
  en: "English",
  zh: "中文",
};
