import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { mapUserMeToMiddlewareMe } from "@/entities/auth/me";
import {
  LOCALE_COOKIE_KEY,
  LOCALE_MANUAL_FLAG_KEY,
  detectLocaleFromAcceptLanguage,
} from "@/shared/lib/locale";
import type { Locale } from "@/i18n/config";

const ACCESS_TOKEN_KEY = "azv_access_token";
const REFRESH_TOKEN_KEY = "azv_refresh_token";
const ME_CACHE_KEY = "azv_me_cache";
/**
 * Session-cookie флаг «клиент уже видел пульт управления активной аренды в
 * этой сессии». Хранит id аренды — так мы не показываем пульт повторно для
 * той же аренды, но если началась новая — снова покажем.
 *
 * Session cookie (без maxAge) → живёт до закрытия вкладки/приложения, что и
 * означает «первый вход в приложение» с точки зрения UX.
 */
const RENT_LANDED_KEY = "azv_rent_landed";
/** 1 год — срок жизни access / refresh / me cache cookie */
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
/**
 * Версия схемы me-кэша. Бампать при изменении семантики любого поля
 * MeData. Бамп → старый кэш отбраковывается через `schemaVersion !== ...`,
 * middleware форс-рефетчит /user/me и пишет уже актуальный снимок.
 *
 * v2: `activeInspectionId` теперь берётся из бэкового `active_inspection`,
 * а не из эвристики по `lastInspection.status`. У старых кук это поле
 * могло быть посчитано по другому источнику.
 * v3: редирект на активный осмотр теперь ведёт на `/mechanic/inspection`
 * (без id) — id зашит в page-layer через `user.activeInspection`.
 * v4: `/mechanic/inspection/{id}` снова стал основным таргетом (теперь
 * это overview-карточка); пошаговый flow переехал на `/{id}/flow`.
 */
const ME_CACHE_SCHEMA_VERSION = 4;

function getApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.azvmotors.kz/";
  return raw.replace(/\/?$/, "");
}

interface MeData {
  /**
   * Версия схемы кэша; в куке используется для отбраковки старого снимка
   * при изменении семантики полей (см. `ME_CACHE_SCHEMA_VERSION`).
   */
  schemaVersion: number;
  id: string;
  isEmailVerified: boolean;
  isDocumentsUploaded: boolean;
  isInformationsFilled: boolean;
  isCitizenKz: boolean | null;
  isContractsSigned: boolean | null;
  isPhotosUploaded: boolean | null;
  isCertificatesUploaded: boolean;
  email: string | null;
  role: string | null;
  /**
   * `transaction_type` последней транзакции — `null`, если в кошельке ещё не
   * было ни одной операции. Сам тип нас не интересует: важен лишь факт, что
   * у юзера есть хоть одна транзакция (тогда `/finish` уже пройден).
   */
  lastTransactionType: string | null;
  /** Бонус «10 000 ₸ за документы» уже зачислен (UserBonus в БД). */
  earlyDocsBonusGranted: boolean;
  /** Окно выдачи (24 ч с created_at) истекло — бонус уже не дадут. */
  earlyDocsBonusWindowExpired: boolean;
  /**
   * SID активного осмотра механика (публичный статус PENDING / IN_USE)
   * или null. Берётся из me.active_inspection (бэк отдаёт только реально
   * активный осмотр; last_inspection включает и COMPLETED, поэтому по
   * нему нельзя ориентироваться). Отдельной ручки my-active не дёргаем
   * — middleware и так уже фетчит me.
   */
  activeInspectionId: string | null;
  /**
   * SID активной аренды клиента (RESERVED / IN_USE / DELIVERING /
   * DELIVERY_RESERVED / DELIVERING_IN_PROGRESS / SCHEDULED) или null.
   * Берётся из me.active_rental — симметрично activeInspectionId для
   * механика. Используется для редиректа клиента на
   * /client/rent/{id}, чтобы он не «потерял» текущую аренду.
   */
  activeRentalId: string | null;
}

/**
 * True, если юзер уже миновал экран `/auth/upload-document/finish`.
 *
 * Возвращаем true в трёх случаях:
 *   1. Есть хоть одна транзакция в кошельке — `/finish` пройден ранее.
 *   2. Бонус зачислен (`earlyDocsBonusGranted`) — на тот же экран возвращать
 *      бессмысленно, даже если транзакция ещё не дошла из-за WS-задержки.
 *   3. Окно выдачи истекло (`earlyDocsBonusWindowExpired`) и бонус так и не
 *      получили — иначе пользователь без транзакций застрял бы в цикле
 *      «/finish → клик → ничего не выдали → снова /finish».
 */
function hasMovedPastBonusScreen(me: MeData): boolean {
  return (
    me.lastTransactionType !== null ||
    me.earlyDocsBonusGranted ||
    me.earlyDocsBonusWindowExpired
  );
}

interface MeCacheExtended extends MeData {
  firstName?: string | null;
  lastName?: string | null;
  patronymic?: string | null;
  iin?: string | null;
  passportNumber?: string | null;
  birthDate?: string | null;
  documentFrontUrl?: string | null;
  documentBackUrl?: string | null;
  selfieUrl?: string | null;
  driversLicenseUrl?: string | null;
  photosStep?: number | null;
  kzDocumentsUploadMode?: "electronic" | "photo" | null;
}

async function fetchMe(token: string): Promise<MeData | null> {
  try {
    const res = await fetch(`${getApiOrigin()}/api/v2/auth/user/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const raw = (await res.json()) as Record<string, unknown>;
    return mapUserMeToMiddlewareMe(raw as Record<string, any>);
  } catch {
    return null;
  }
}

function readMeCache(request: NextRequest): MeCacheExtended | null {
  const raw = request.cookies.get(ME_CACHE_KEY)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MeCacheExtended;
  } catch {
    return null;
  }
}

function buildFinishRedirectUrl(
  request: NextRequest,
  me: MeData,
  cache: MeCacheExtended | null,
): string {
  const params = new URLSearchParams(request.nextUrl.searchParams);
  params.set("citizen", String(me.isCitizenKz));
  if (cache?.kzDocumentsUploadMode === "electronic" || cache?.kzDocumentsUploadMode === "photo") {
    params.set("mode", cache.kzDocumentsUploadMode);
  }
  const dest = new URL("/auth/upload-document/finish", request.url);
  dest.search = params.toString();
  return dest.pathname + dest.search;
}

function buildUploadRedirectUrl(
  basePath: string,
  me: MeData,
  cache: MeCacheExtended | null,
): string {
  const params = new URLSearchParams();
  params.set("citizen", String(me.isCitizenKz));

  if (!cache) return `${basePath}?${params.toString()}`;

  const set = (key: string, val: string | null | undefined) => {
    if (val) params.set(key, val);
  };

  set("firstName", cache.firstName);
  set("lastName", cache.lastName);
  set("patronymic", cache.patronymic);
  set("iin", cache.iin);
  set("passportNumber", cache.passportNumber);
  set("birthDate", cache.birthDate);
  set("documentFrontUrl", cache.documentFrontUrl);
  set("documentBackUrl", cache.documentBackUrl);
  set("selfieUrl", cache.selfieUrl);
  set("driversLicenseUrl", cache.driversLicenseUrl);

  if (basePath.includes("/photos")) {
    if (cache.photosStep != null) {
      params.set("step", String(cache.photosStep));
    }
    if (cache.kzDocumentsUploadMode === "electronic" || cache.kzDocumentsUploadMode === "photo") {
      params.set("mode", cache.kzDocumentsUploadMode);
    }
  }

  return `${basePath}?${params.toString()}`;
}

function setMeCacheCookie(response: NextResponse, me: MeData, request: NextRequest): void {
  const prev = readMeCache(request);
  const merged: MeCacheExtended = { ...(prev ?? {}), ...me };
  response.cookies.set(ME_CACHE_KEY, JSON.stringify(merged), {
    maxAge: COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
}

function clearMeCacheCookie(response: NextResponse): void {
  response.cookies.set(ME_CACHE_KEY, "", { maxAge: 0, path: "/" });
}

function clearTokenCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  response.cookies.set(REFRESH_TOKEN_KEY, "", { maxAge: 0, path: "/" });
  clearMeCacheCookie(response);
  return response;
}

/**
 * Пути, которые НЕ перекрываются редиректом на активный осмотр,
 * даже если у механика он есть. Профиль, меню, чат, уведомления —
 * это критичные «всегда-доступные» экраны. Список машин и карта
 * (vehicles/list, vehicles/map) тоже разрешены: механику бывает
 * нужно посмотреть свой автопарк или ситуацию на карте, не выходя
 * из активного осмотра — нижний навбар явно ведёт на эти страницы.
 */
function isInspectionAllowlistPath(pathname: string): boolean {
  return (
    pathname.startsWith("/mechanic/profile") ||
    pathname.startsWith("/mechanic/menu") ||
    pathname.startsWith("/mechanic/chat") ||
    pathname.startsWith("/mechanic/notifications") ||
    pathname.startsWith("/mechanic/terms") ||
    pathname.startsWith("/mechanic/inspections") ||
    pathname.startsWith("/mechanic/vehicles/list") ||
    pathname.startsWith("/mechanic/vehicles/map")
  );
}

/**
 * Allowlist для клиента с активной арендой: пути, куда можно ходить
 * даже когда `activeRentalId != null`. Wallet нужен для пополнения
 * при insufficient_balance; menu/chat/notifications/profile/terms —
 * критичные «всегда-доступные»; guarantor/my-cars/referral — экраны
 * личного кабинета, которые пользователь ожидает видеть в любой момент;
 * vehicles/map оставлен, чтобы клиент мог посмотреть карту, не теряя
 * текущую аренду. `/client/vehicles/list` намеренно НЕ в allowlist —
 * во время активной аренды клиент не должен листать другие машины.
 */
function isRentAllowlistPath(pathname: string): boolean {
  return (
    pathname.startsWith("/client/wallet") ||
    pathname.startsWith("/client/menu") ||
    pathname.startsWith("/client/chat") ||
    pathname.startsWith("/client/notifications") ||
    pathname.startsWith("/client/profile") ||
    pathname.startsWith("/client/terms") ||
    pathname.startsWith("/client/trips") ||
    pathname.startsWith("/client/guarantor") ||
    pathname.startsWith("/client/my-cars") ||
    pathname.startsWith("/client/referral") ||
    pathname.startsWith("/client/vehicles/map")
  );
}

function makeResponse(
  request: NextRequest,
  redirectTo: string | null,
  me: MeData | null = null,
): NextResponse {
  const res = redirectTo
    ? NextResponse.redirect(new URL(redirectTo, request.url))
    : NextResponse.next();
  if (me) setMeCacheCookie(res, me, request);
  return res;
}

function isProtectedAuthPath(pathname: string): boolean {
  return (
    pathname.startsWith("/client") ||
    pathname.startsWith("/mechanic") ||
    pathname.startsWith("/auth/upload-document") ||
    pathname.startsWith("/auth/registration/finish")
  );
}

function isMechanicAreaRole(role: string | null): boolean {
  const normalized = (role ?? "").toLowerCase();
  return (
    normalized === "mechanic" ||
    normalized === "security" ||
    normalized === "admin"
  );
}

/**
 * Второй отказ МВД — конечное состояние заявки: дальше юзеру делать в
 * приложении нечего. Авто-выход: чистим токены и уводим на /auth, чтобы
 * не залипал на заблокированных экранах.
 */
function isSecondMvdReject(role: string | null): boolean {
  return (role ?? "").toUpperCase() === "REJECTSECOND";
}

/**
 * Автодетект локали из `Accept-Language` на входе в приложение.
 * Работает, только если пользователь ещё НЕ выбрал язык руками (нет флага
 * `locale_manual`). Как только флаг проставлен свитчером — уважаем выбор
 * и ничего не перезаписываем, пока флаг не будет снят через reset.
 *
 * Если автодетект применим — парсим язык телефона/браузера и подкладываем
 * в `request.cookies`, чтобы `getRequestConfig` этого же запроса взял
 * свежую локаль. Возвращённое значение затем пишется на ответе как session
 * cookie: она умирает при закрытии приложения, поэтому при новом входе
 * снова прогоняется детект и подхватывается актуальный язык системы.
 */
function resolveAutoLocale(request: NextRequest): Locale | null {
  if (request.cookies.get(LOCALE_MANUAL_FLAG_KEY)?.value) return null;
  const detected = detectLocaleFromAcceptLanguage(
    request.headers.get("accept-language"),
  );
  request.cookies.set(LOCALE_COOKIE_KEY, detected);
  return detected;
}

function applyLocaleCookie(response: NextResponse, locale: Locale): void {
  response.cookies.set(LOCALE_COOKIE_KEY, locale, {
    // Session cookie: без maxAge/expires — сгорает при закрытии
    // вкладки/приложения. На следующем входе автодетект прогонится заново.
    path: "/",
    sameSite: "lax",
  });
}

/**
 * RSC/prefetch — служебные запросы Next.js внутри уже открытого SPA.
 * Для них перезаписывать локаль не надо: пользователь ничего «нового»
 * не открывал, cookie уже установлена от предыдущего full-page запроса,
 * лишний Set-Cookie только затрёт ручной выбор в разгар навигации.
 */
function isInternalNavigation(request: NextRequest): boolean {
  return (
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") !== null
  );
}

export async function middleware(request: NextRequest) {
  const autoLocale = isInternalNavigation(request)
    ? null
    : resolveAutoLocale(request);
  const response = await runAppFlow(request);
  if (autoLocale) applyLocaleCookie(response, autoLocale);
  return response;
}

async function runAppFlow(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  const isClientNavigation =
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") !== null;
  if (isClientNavigation) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;

  if (!accessToken) {
    if (isProtectedAuthPath(pathname)) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
    return NextResponse.next();
  }

  const cachedMe = readMeCache(request);
  let me: MeData | null = cachedMe;
  let meFetched = false;

  // Кэш считаем устаревшим в двух случаях:
  //   1. В нём нет ключевых полей, добавленных в новых релизах — иначе на
  //      старых cookie middleware решает по undefined → false и неправильно
  //      гоняет юзера на /finish либо игнорирует активный осмотр.
  //   2. `schemaVersion` отстаёт от `ME_CACHE_SCHEMA_VERSION` — значит,
  //      поменялась семантика какого-то поля (не имя/тип), и старый
  //      снимок мог быть посчитан по другой логике.
  // Проверяем через `in`, т.к. в куках теоретически может лежать legacy-JSON
  // без этих ключей — типизация MeData это не отражает.
  const cacheHasRequiredFields =
    me != null &&
    "earlyDocsBonusGranted" in me &&
    "activeInspectionId" in me &&
    "activeRentalId" in me &&
    "schemaVersion" in me &&
    me.schemaVersion === ME_CACHE_SCHEMA_VERSION;

  if (!me || !cacheHasRequiredFields) {
    me = await fetchMe(accessToken);
    meFetched = true;
  }

  if (!me) {
    if (pathname.startsWith("/auth")) {
      return clearTokenCookies(NextResponse.next());
    }
    if (isProtectedAuthPath(pathname)) {
      return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
    }
    return clearTokenCookies(NextResponse.redirect(new URL("/auth", request.url)));
  }

  const meForCookie = meFetched ? me : null;

  // Авто-выход при втором отказе МВД — раньше остальных проверок,
  // чтобы пользователь не успел уйти на онбординг/upload-document/finish.
  if (isSecondMvdReject(me.role)) {
    if (pathname.startsWith("/auth") && !isProtectedAuthPath(pathname)) {
      // Уже на публичной странице авторизации — даём дойти, но всё равно
      // вычищаем сессию, чтобы при возврате он начал с чистого листа.
      return clearTokenCookies(NextResponse.next());
    }
    return clearTokenCookies(
      NextResponse.redirect(new URL("/auth", request.url)),
    );
  }

  if (me.isContractsSigned !== true) {
    if (pathname.startsWith("/auth/registration/finish")) {
      return makeResponse(request, null, meForCookie);
    }
    return makeResponse(request, "/auth/registration/finish", meForCookie);
  }

  if (me.isCitizenKz == null) {
    if (pathname === "/auth/upload-document" || pathname.startsWith("/auth/upload-document/map")) {
      return makeResponse(request, null, meForCookie);
    }
    return makeResponse(request, "/auth/upload-document", meForCookie);
  }

  if (pathname.startsWith("/auth/upload-document/finish")) {
    // Бонус уже выдан — пользователь не должен попадать обратно на /finish.
    if (hasMovedPastBonusScreen(me)) {
      const target = isMechanicAreaRole(me.role)
        ? "/mechanic/vehicles/map"
        : "/client/vehicles/map";
      return makeResponse(request, target, meForCookie);
    }
    return makeResponse(request, null, meForCookie);
  }

  const uploadDocumentComplete =
    me.isInformationsFilled === true && me.isPhotosUploaded === true;

  if (!uploadDocumentComplete) {
    const onUploadDocument =
      pathname === "/auth/upload-document" ||
      pathname.startsWith("/auth/upload-document/informations") ||
      pathname.startsWith("/auth/upload-document/photos") ||
      pathname.startsWith("/auth/upload-document/finish") ||
      pathname.startsWith("/auth/upload-document/map");
    if (onUploadDocument) {
      return makeResponse(request, null, meForCookie);
    }
    if (!me.isInformationsFilled) {
      const url = buildUploadRedirectUrl("/auth/upload-document/informations", me, cachedMe);
      return makeResponse(request, url, meForCookie);
    }
    if (!me.isPhotosUploaded) {
      const url = buildUploadRedirectUrl("/auth/upload-document/photos", me, cachedMe);
      return makeResponse(request, url, meForCookie);
    }
  }

  if (
    pathname.startsWith("/auth/upload-document/photos") ||
    pathname.startsWith("/auth/upload-document/informations") ||
    pathname === "/auth/upload-document"
  ) {
    return makeResponse(request, null, meForCookie);
  }

  if (pathname.startsWith("/auth/upload-document/map")) {
    return makeResponse(request, null, meForCookie);
  }

  if (pathname.startsWith("/auth")) {
    // Если бонус уже забран — не возвращаем пользователя на /finish, ведём в основное приложение.
    if (hasMovedPastBonusScreen(me)) {
      const target = isMechanicAreaRole(me.role)
        ? "/mechanic/vehicles/map"
        : "/client/vehicles/map";
      return makeResponse(request, target, meForCookie);
    }
    const url = buildFinishRedirectUrl(request, me, cachedMe);
    return makeResponse(request, url, meForCookie);
  }

  // Юзер с уже подписанными договорами и загруженными документами, но без
  // транзакций / без выданного бонуса / в пределах окна выдачи — должен
  // вернуться на /finish, чтобы забрать бонус. Без этой ветки юзер,
  // попавший на /client/* или /mechanic/* напрямую (deep link, рефреш после
  // первого редиректа), мимо бонус-экрана уже не вернётся.
  if (!hasMovedPastBonusScreen(me)) {
    const url = buildFinishRedirectUrl(request, me, cachedMe);
    return makeResponse(request, url, meForCookie);
  }

  // Активный осмотр перекрывает все mechanic-маршруты раньше остальных
  // development-веток. Источник правды — me.activeInspectionId (приходит
  // из active_inspection в /me). Таргет — overview-карточка
  // `/mechanic/inspection/{id}`; пошаговый pipeline сидит на
  // `/mechanic/inspection/{id}/flow`. `onTarget` пускает оба, чтобы
  // механик не вылетал из flow назад на overview.
  if (isMechanicAreaRole(me.role) && me.activeInspectionId) {
    const target = `/mechanic/inspection/${me.activeInspectionId}`;
    const onTarget = pathname === target || pathname.startsWith(`${target}/`);
    const onAllowlist = isInspectionAllowlistPath(pathname);
    if (!onTarget && !onAllowlist && !pathname.startsWith("/auth")) {
      return makeResponse(request, target, meForCookie);
    }
  }

  // Активная аренда клиента — симметрично активному осмотру механика,
  // но с двумя таргетами:
  //   • Первый вход в приложение (session cookie `azv_rent_landed` не
  //     совпадает с текущей арендой) → `/client/rent/{id}` — пульт
  //     управления. Проставляем cookie, чтобы дальше по сессии на этот
  //     таргет не редиректить.
  //   • Дальше по сессии → `/client/trips` — список поездок. С него
  //     пользователь сам зайдёт в активную аренду, если понадобится.
  // Allowlist пускает кошелёк/меню/чат/профиль/уведомления/список машин/
  // карту/сами trips — чтобы клиент мог пополнить баланс или посмотреть
  // другие машины, не теряя аренду.
  if (!isMechanicAreaRole(me.role) && me.activeRentalId) {
    const rentTarget = `/client/rent/${me.activeRentalId}`;
    const tripsTarget = "/client/trips";
    const onRentTarget =
      pathname === rentTarget || pathname.startsWith(`${rentTarget}/`);
    const onAllowlist = isRentAllowlistPath(pathname);
    const landedRentalId = request.cookies.get(RENT_LANDED_KEY)?.value;
    const alreadyLanded = landedRentalId === me.activeRentalId;

    if (!onRentTarget && !onAllowlist && !pathname.startsWith("/auth")) {
      const target = alreadyLanded ? tripsTarget : rentTarget;
      const res = NextResponse.redirect(new URL(target, request.url));
      if (meForCookie) setMeCacheCookie(res, meForCookie, request);
      if (!alreadyLanded) {
        // Session cookie: без maxAge/expires — очистится при закрытии
        // вкладки/приложения, тогда «первый вход» повторится.
        res.cookies.set(RENT_LANDED_KEY, me.activeRentalId, {
          path: "/",
          sameSite: "lax",
        });
      }
      return res;
    }

    // Пользователь зашёл на пульт (или уже на нём) — отмечаем, что первый
    // вход состоялся, чтобы дальнейшая навигация по сессии не форсила пульт.
    if (onRentTarget && !alreadyLanded) {
      const res = NextResponse.next();
      if (meForCookie) setMeCacheCookie(res, meForCookie, request);
      res.cookies.set(RENT_LANDED_KEY, me.activeRentalId, {
        path: "/",
        sameSite: "lax",
      });
      return res;
    }
  }

  if (isMechanicAreaRole(me.role)) {
    if (pathname === "/" || pathname.startsWith("/client")) {
      return makeResponse(request, "/mechanic/vehicles/map", meForCookie);
    }
  } else {
    if (pathname.startsWith("/mechanic")) {
      return makeResponse(request, "/client/vehicles/map", meForCookie);
    }
  }

  return makeResponse(request, null, meForCookie);
}

export const config = {
  matcher: ["/client/:path*", "/mechanic/:path*", "/auth/:path*"],
};
