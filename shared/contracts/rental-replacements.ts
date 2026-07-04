// Подстановка данных машины и арендатора в HTML-шаблоны договоров
// перед показом в ContractViewer. До рефакторинга бэк отдавал
// заполненный HTML через отдельный эндпоинт; теперь шаблон тянется
// статически из /docs/html, а данные подставляет фронт по overview.
//
// Покрываются:
//   {date}                                 — сегодняшняя дата (dd.mm.yyyy)
//   {___car_name_____} … (8 полей)          — данные машины (overview.car)
//   ${full_name} ${login} ${client_id}      — данные клиента (overview.last_renter)
//   ${digital_signature}                    — UUID-подпись клиента (overview.last_renter)
//   ${rental_id} ${rent_id}                 — id осмотра/аренды (overview.rental_id)
//   ${user.first_name} ${user.last_name}    — клиент в теле договора

export interface ContractCarData {
  id: string;
  name: string;
  plateNumber: string | null;
  year: number | null;
  bodyType: string | null;
  vin: string | null;
  color: string | null;
  insurancePolicyNumber: string | null;
}

export interface ContractRenterData {
  id: string;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  phoneNumber: string | null;
  digitalSignature: string | null;
}

interface ContractContext {
  car: ContractCarData | null;
  renter: ContractRenterData | null;
  rentalId: string | null;
  /** Дата подписания в формате `dd.mm.yyyy` (формат акта). */
  date: string;
}

/** «Фамилия Имя Отчество», пустые части отсеиваются — никаких двойных пробелов. */
function fullName(r: ContractRenterData | null): string {
  if (!r) return "";
  return [r.lastName, r.firstName, r.middleName]
    .filter((s): s is string => !!s && s.length > 0)
    .join(" ");
}

// Перевод строковых значений `CarBodyType` (бэк отдаёт «SEDAN», «SUV»…) в
// русскоязычные формы для контракта. Совпадает с mapping'ом из
// azv-webview/RentalContractViewer.translateBodyType. Если тип не в
// словаре — оставляем исходное значение, чтобы не терять данные.
const BODY_TYPE_RU: Record<string, string> = {
  SEDAN: "Седан",
  SUV: "Внедорожник",
  CROSSOVER: "Кроссовер",
  COUPE: "Купе",
  HATCHBACK: "Хэтчбек",
  CONVERTIBLE: "Кабриолет",
  WAGON: "Универсал",
  MINIBUS: "Микроавтобус",
  ELECTRIC: "Электромобиль",
};
function translateBodyType(v: string | null | undefined): string {
  if (!v) return "";
  return BODY_TYPE_RU[v.toUpperCase()] ?? v;
}

// Имя плейсхолдера → как взять значение из контекста. Шаблоны
// используют переменное число подчёркиваний между фигурными скобками
// ({___car_name_____}, {______car_vin_________}), поэтому матчим
// регексом \{_*<name>_*\} — выживет, если в HTML кто-то поправит
// количество подчёркиваний.
const RULES: Array<[RegExp, (c: ContractContext) => string]> = [
  // Машина — {…} плейсхолдеры (с произвольным числом подчёркиваний).
  [/\{date\}/g,                          (c) => c.date],
  [/\{_*car_name_*\}/g,                  (c) => c.car?.name ?? ""],
  [/\{_*car_plate_number_*\}/g,          (c) => c.car?.plateNumber ?? ""],
  [/\{_*car_id_*\}/g,                    (c) => c.car?.id ?? ""],
  [/\{_*car_year_*\}/g,                  (c) => (c.car?.year != null ? String(c.car.year) : "")],
  [/\{_*car_body_type_*\}/g,             (c) => translateBodyType(c.car?.bodyType)],
  [/\{_*car_vin_*\}/g,                   (c) => c.car?.vin ?? ""],
  [/\{_*car_color_*\}/g,                 (c) => c.car?.color ?? ""],
  [/\{_*insurance_policy_number_*\}/g,   (c) => c.car?.insurancePolicyNumber ?? ""],

  // Клиент и аренда — ${…} плейсхолдеры. user.first_name/user.last_name
  // встречаются в теле договора («…и ${user.first_name} ${user.last_name}…»);
  // rent_id — синоним rental_id, попадается в rental_main_contract.html.
  [/\$\{user\.first_name\}/g,            (c) => c.renter?.firstName ?? ""],
  [/\$\{user\.last_name\}/g,             (c) => c.renter?.lastName ?? ""],
  [/\$\{full_name\}/g,                   (c) => fullName(c.renter)],
  // ${renter} встречается в теле rental_main_contract («…и ${renter}…»)
  // как ФИО арендатора — то же значение, что и ${full_name}.
  [/\$\{renter\}/g,                      (c) => fullName(c.renter)],
  [/\$\{login\}/g,                       (c) => c.renter?.phoneNumber ?? ""],
  [/\$\{client_id\}/g,                   (c) => c.renter?.id ?? ""],
  [/\$\{digital_signature\}/g,           (c) => c.renter?.digitalSignature ?? ""],
  [/\$\{rental_id\}/g,                   (c) => c.rentalId ?? ""],
  [/\$\{rent_id\}/g,                     (c) => c.rentalId ?? ""],
];

const HTML_ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => HTML_ESC[ch]);
}

/**
 * Подставляет данные машины и дату в HTML-шаблон договора.
 * Для отсутствующих полей (null) оставляет место пустым.
 * Возвращает новую строку — оригинал не меняется.
 */
export function applyContractReplacements(
  html: string,
  ctx: ContractContext,
): string {
  let out = html;
  for (const [pattern, getter] of RULES) {
    out = out.replace(pattern, escapeHtml(getter(ctx)));
  }
  return out;
}

/** Сегодняшняя дата в формате `dd.mm.yyyy` (формат, в котором поле
 *  `{date}` отображается в актах по умолчанию). */
export function todayKzDate(): string {
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}
