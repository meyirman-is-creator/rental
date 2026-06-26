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
  date: string;
}

function fullName(r: ContractRenterData | null): string {
  if (!r) return "";
  return [r.lastName, r.firstName, r.middleName]
    .filter((s): s is string => !!s && s.length > 0)
    .join(" ");
}

const RULES: Array<[RegExp, (c: ContractContext) => string]> = [
  [/\{date\}/g,                          (c) => c.date],
  [/\{_*car_name_*\}/g,                  (c) => c.car?.name ?? ""],
  [/\{_*car_plate_number_*\}/g,          (c) => c.car?.plateNumber ?? ""],
  [/\{_*car_id_*\}/g,                    (c) => c.car?.id ?? ""],
  [/\{_*car_year_*\}/g,                  (c) => (c.car?.year != null ? String(c.car.year) : "")],
  [/\{_*car_body_type_*\}/g,             (c) => c.car?.bodyType ?? ""],
  [/\{_*car_vin_*\}/g,                   (c) => c.car?.vin ?? ""],
  [/\{_*car_color_*\}/g,                 (c) => c.car?.color ?? ""],
  [/\{_*insurance_policy_number_*\}/g,   (c) => c.car?.insurancePolicyNumber ?? ""],
  [/\$\{user\.first_name\}/g,            (c) => c.renter?.firstName ?? ""],
  [/\$\{user\.last_name\}/g,             (c) => c.renter?.lastName ?? ""],
  [/\$\{full_name\}/g,                   (c) => fullName(c.renter)],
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

export function todayKzDate(): string {
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}
