/**
 * Подстановка плейсхолдеров в HTML-договоры гаранта.
 *
 * Поддерживаемые плейсхолдеры (в `warranty_agreement_new.html` и
 * `main_contract_for_guarantee.html`):
 *
 * Новый формат `${field}`:
 *   ${full_name}, ${login}, ${digital_signature},
 *   ${guarantor_id}, ${guarantor_phone}, ${guarantee_id}, ${renter}
 *
 * Старый формат `{___field___}` (любое число подчёркиваний/пробелов вокруг
 * имени поля):
 *   {_____guarantor_fullname_______}, {____guarantor_iin________},
 *   {_____guarantor_phone_______}, {__ guarantor_email__},
 *   {___guarantor_id____}, {_____client_fullname_______},
 *   {___client_iin____}, {___client_phone______},
 *   {____client_email______}, {__client_id___}.
 */

const FALLBACK = "___________________";

export interface GuarantorContractInjectData {
  // Гарант (тот, кто подписал договор).
  full_name: string;
  login: string;
  digital_signature: string;
  guarantor_id: string;
  guarantor_phone: string;
  guarantor_iin: string;
  guarantor_email: string;
  // Клиент (тот, за кого ручаются).
  renter: string;
  client_id: string;
  client_phone: string;
  client_iin: string;
  client_email: string;
  // Связь гарант-клиент.
  guarantee_id: string;
}

function safe(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return FALLBACK;
  return String(value).trim();
}

/**
 * Карта старых полей `{___field___}` → значение из инжект-данных.
 * Поля-синонимы (`guarantor_fullname` → `full_name`) разрезолвлены здесь.
 */
function legacyFieldValue(
  data: GuarantorContractInjectData,
  field: string,
): string | null {
  switch (field) {
    case "guarantor_fullname":
      return safe(data.full_name);
    case "guarantor_iin":
      return safe(data.guarantor_iin);
    case "guarantor_phone":
      return safe(data.guarantor_phone);
    case "guarantor_email":
      return safe(data.guarantor_email);
    case "guarantor_id":
      return safe(data.guarantor_id);
    case "client_fullname":
      return safe(data.renter);
    case "client_iin":
      return safe(data.client_iin);
    case "client_phone":
      return safe(data.client_phone);
    case "client_email":
      return safe(data.client_email);
    case "client_id":
      return safe(data.client_id);
    default:
      return null;
  }
}

export function injectGuarantorContractData(
  html: string,
  data: GuarantorContractInjectData,
): string {
  // 1) Новый формат `${field}` — точечная замена.
  let out = html
    .replace(/\$\{full_name\}/g, safe(data.full_name))
    .replace(/\$\{login\}/g, safe(data.login))
    .replace(/\$\{digital_signature\}/g, safe(data.digital_signature))
    .replace(/\$\{guarantor_id\}/g, safe(data.guarantor_id))
    .replace(/\$\{guarantor_phone\}/g, safe(data.guarantor_phone))
    .replace(/\$\{guarantee_id\}/g, safe(data.guarantee_id))
    .replace(/\$\{renter\}/g, safe(data.renter));

  // 2) Старый формат `{___field___}` — общий regex.
  out = out.replace(
    /\{[_\s]+([a-z][a-z0-9_]*)[_\s]+\}/g,
    (match, field: string) => {
      const value = legacyFieldValue(data, field);
      // Неизвестное поле (например, `car_name` — данных нет): оставляем
      // плейсхолдер как есть, чтобы не молча подставить FALLBACK.
      return value ?? match;
    },
  );

  return out;
}
