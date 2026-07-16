import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { readFile } from "fs/promises";
import { join } from "path";
import { type Locale, locales } from "./config";
import { NAMESPACES } from "./namespaces";
import { detectLocaleFromAcceptLanguage } from "@/shared/lib/locale";

const MESSAGES_DIR = join(process.cwd(), "messages");

async function loadJSON(relativePath: string) {
  const raw = await readFile(join(MESSAGES_DIR, relativePath), "utf-8");
  return JSON.parse(raw);
}

function deepMerge(
  target: Record<string, unknown>,
  ...sources: Record<string, unknown>[]
) {
  for (const source of sources) {
    for (const key of Object.keys(source)) {
      const val = source[key];
      if (val && typeof val === "object" && !Array.isArray(val)) {
        (target as Record<string, unknown>)[key] = deepMerge(
          ((target as Record<string, unknown>)[key] as Record<string, unknown>) ?? {},
          val as Record<string, unknown>,
        );
      } else {
        (target as Record<string, unknown>)[key] = val;
      }
    }
  }
  return target;
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const raw = cookieStore.get("locale")?.value;
  // Cookie — источник правды (её выставляет middleware при первом заходе
  // либо пользователь через свитчер). Если её нет (страницы вне matcher
  // middleware: `/`, `/pay`, `/wallet`, либо самая первая RSC-загрузка) —
  // авто-детектим из `Accept-Language` браузера/телефона; для языков вне
  // ru/en/kz/zh detectLocaleFromAcceptLanguage сам вернёт `en`.
  const locale: Locale = locales.includes(raw as Locale)
    ? (raw as Locale)
    : detectLocaleFromAcceptLanguage((await headers()).get("accept-language"));

  const entries = Object.entries(NAMESPACES);
  const loaded = await Promise.all(
    entries.map(async ([, pathOrPaths]) => {
      if (Array.isArray(pathOrPaths)) {
        const parts = await Promise.all(
          pathOrPaths.map((p) => loadJSON(`${p}/${locale}.json`)),
        );
        return deepMerge({}, ...parts);
      }
      return loadJSON(`${pathOrPaths}/${locale}.json`);
    }),
  );

  const messages: Record<string, unknown> = {};
  entries.forEach(([ns], i) => {
    messages[ns] = loaded[i];
  });

  return { locale, messages };
});
