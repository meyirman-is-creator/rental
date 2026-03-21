/**
 * Валидации для формы «Личная информация» (upload-document/informations).
 * Логика согласована с webview (documentDetailsValidation), чтобы не было
 * ошибок вроде «ИИН не соответствует дате рождения» при одинаковых данных.
 */

/** Ключи сообщений об ошибках для t() в namespace authUploadDocumentInformations */
export const InformationsValidationKeys = {
  ageRequirement: "validationAge",
  expiryPast: "validationExpiryPast",
  firstNameMin: "validationFirstNameMin",
  lastNameMin: "validationLastNameMin",
  passportRequired: "validationPassportRequired",
  iinLength: "validationIinLength",
  invalidIin: "validationInvalidIin",
  iinMismatch: "validationIinMismatch",
  iinRequired: "validationIinRequired",
  birthYearMax: "validationBirthYearMax",
} as const;

export type InformationsValidationKey =
  (typeof InformationsValidationKeys)[keyof typeof InformationsValidationKeys];

/** Данные формы для проверки (общие + опционально паспорт или ИИН) */
export interface InformationsFormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  driverLicenseExpiry: string;
  /** Для не граждан РК */
  passportNumber?: string;
  passportExpiry?: string;
  /** Для граждан РК */
  iin?: string;
  idCardExpiry?: string;
}

const MIN_NAME_LENGTH = 2;

/**
 * Проверяет, что возраст по дате рождения не менее 18 лет.
 */
export function validateAge(birthDate: string): boolean {
  if (!birthDate) return false;
  const today = new Date();
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return false;
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 18;
}

/**
 * Проверяет, что дата истечения в будущем (не сегодня и не в прошлом).
 * Возвращает ключ ошибки или пустую строку.
 */
export function validateExpiryDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  if (date.getTime() <= today.getTime()) {
    return InformationsValidationKeys.expiryPast;
  }
  return "";
}

/**
 * Валидация имени. Минимум 2 символа (без учёта пробелов по краям).
 */
export function validateFirstName(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) return InformationsValidationKeys.firstNameMin;
  if (trimmed.length < MIN_NAME_LENGTH) return InformationsValidationKeys.firstNameMin;
  return "";
}

/**
 * Валидация фамилии. Минимум 2 символа.
 */
export function validateLastName(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) return InformationsValidationKeys.lastNameMin;
  if (trimmed.length < MIN_NAME_LENGTH) return InformationsValidationKeys.lastNameMin;
  return "";
}

/**
 * Валидация номера паспорта. Не пустой.
 */
export function validatePassportNumber(value: string): string {
  if (!value || value.trim().length === 0) {
    return InformationsValidationKeys.passportRequired;
  }
  return "";
}

/** Максимальный год рождения = текущий год (чтобы можно было выбрать «сегодня» — кому-то сегодня исполняется 18). */
function getMaxBirthYear(): number {
  return new Date().getFullYear();
}

/** Ожидаемые 7-е цифры ИИН по веку года рождения: 0 допускается для любого века, 1–6 по полу/веку. */
function getExpectedSeventhDigitForYear(birthYear: number): number[] {
  if (birthYear >= 1800 && birthYear <= 1899) return [0, 1, 2];
  if (birthYear >= 1900 && birthYear <= 1999) return [0, 3, 4];
  if (birthYear >= 2000 && birthYear <= getMaxBirthYear()) return [0, 5, 6];
  return [];
}

/** Проверка соответствия ИИН дате рождения (граждане РК). 7-я цифра может быть 0 (ГГММДД без века). */
function iinBirthDateMatch(iin: string, birthDate: string): boolean {
  if (!/^\d{12}$/.test(iin) || !birthDate) return false;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return false;
  const birthYear = birth.getFullYear();
  const birthMonth = birth.getMonth() + 1;
  const birthDay = birth.getDate();
  if (birthYear > getMaxBirthYear()) return false;
  const seventhDigit = parseInt(iin.charAt(6), 10);
  const yearPart = parseInt(iin.substring(0, 2), 10);
  const monthPart = parseInt(iin.substring(2, 4), 10);
  const dayPart = parseInt(iin.substring(4, 6), 10);
  if (![0, 1, 2, 3, 4, 5, 6].includes(seventhDigit)) return false;
  if (seventhDigit === 0) {
    return (
      yearPart === birthYear % 100 &&
      monthPart === birthMonth &&
      dayPart === birthDay
    );
  }
  const expected = getExpectedSeventhDigitForYear(birthYear);
  if (!expected.includes(seventhDigit)) return false;
  const century = seventhDigit <= 2 ? 1800 : seventhDigit <= 4 ? 1900 : 2000;
  const iinYear = century + yearPart;
  return iinYear === birthYear && monthPart === birthMonth && dayPart === birthDay;
}

/**
 * Валидация ИИН (граждане РК). 12 цифр, 7-я цифра 0–6, соответствие дате рождения.
 * Год рождения не более 2025 (1993 можно, 2093 нельзя).
 */
export function validateIIN(iin: string, birthDate: string): string {
  const trimmed = (iin || "").replace(/\D/g, "");
  if (trimmed.length === 0) return InformationsValidationKeys.iinRequired;
  if (trimmed.length !== 12) return InformationsValidationKeys.iinLength;
  const seventhDigit = parseInt(trimmed.charAt(6), 10);
  if (![0, 1, 2, 3, 4, 5, 6].includes(seventhDigit)) return InformationsValidationKeys.invalidIin;
  if (birthDate && !iinBirthDateMatch(trimmed, birthDate)) return InformationsValidationKeys.iinMismatch;
  return "";
}

/**
 * Валидация даты рождения. Возраст не менее 18 лет, год не позже текущего.
 */
export function validateDateOfBirth(value: string): string {
  if (!value) return "";
  const birth = new Date(value);
  if (Number.isNaN(birth.getTime())) return "";
  if (birth.getFullYear() > getMaxBirthYear()) return InformationsValidationKeys.birthYearMax;
  if (!validateAge(value)) return InformationsValidationKeys.ageRequirement;
  return "";
}

/**
 * Максимальная дата рождения (18 лет назад от сегодня).
 */
export function getMaxBirthDate(): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 18);
  return date.toISOString().split("T")[0];
}

/**
 * Минимальная дата истечения (завтра).
 */
export function getMinExpiryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split("T")[0];
}

/**
 * Максимальная дата истечения (сегодня + years лет).
 */
export function getMaxExpiryDate(years: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + years);
  return date.toISOString().split("T")[0];
}

export type InformationsFieldName =
  | "firstName"
  | "lastName"
  | "passportNumber"
  | "passportExpiry"
  | "iin"
  | "idCardExpiry"
  | "dateOfBirth"
  | "driverLicenseExpiry";

/**
 * Валидация одного поля при изменении.
 * Для полей iin/idCardExpiry передайте isCitizen: true и при iin — birthDate для проверки соответствия.
 */
export function validateInformationsField(
  name: InformationsFieldName,
  value: string,
  context?: { isCitizen: boolean; birthDate: string }
): string {
  switch (name) {
    case "firstName":
      return validateFirstName(value);
    case "lastName":
      return validateLastName(value);
    case "passportNumber":
      return validatePassportNumber(value);
    case "passportExpiry":
    case "idCardExpiry":
      return validateExpiryDate(value);
    case "iin":
      return context?.isCitizen ? validateIIN(value, context.birthDate) : "";
    case "dateOfBirth":
      return validateDateOfBirth(value);
    case "driverLicenseExpiry":
      return validateExpiryDate(value);
    default:
      return "";
  }
}

/**
 * Проверка, что форма полностью валидна. Для граждан РК проверяются iin и idCardExpiry, иначе passportNumber и passportExpiry.
 */
export function isInformationsFormValid(
  data: InformationsFormData,
  errors: Record<string, string>,
  isCitizen: boolean
): boolean {
  const hasFirstName = data.firstName.trim().length >= MIN_NAME_LENGTH;
  const hasLastName = data.lastName.trim().length >= MIN_NAME_LENGTH;
  const hasBirthDate = !!data.dateOfBirth && validateAge(data.dateOfBirth);
  const hasLicenseExpiry = !!data.driverLicenseExpiry && validateExpiryDate(data.driverLicenseExpiry) === "";
  const hasNoErrors = Object.keys(errors).length === 0;

  if (isCitizen) {
    const hasIin = (data.iin ?? "").replace(/\D/g, "").length === 12 && validateIIN(data.iin ?? "", data.dateOfBirth) === "";
    const hasIdCardExpiry = !!data.idCardExpiry && validateExpiryDate(data.idCardExpiry) === "";
    return hasFirstName && hasLastName && hasBirthDate && hasIin && hasIdCardExpiry && hasLicenseExpiry && hasNoErrors;
  }

  const hasPassport = (data.passportNumber ?? "").trim().length > 0;
  const hasPassportExpiry = !!data.passportExpiry && validateExpiryDate(data.passportExpiry) === "";
  return hasFirstName && hasLastName && hasPassport && hasBirthDate && hasPassportExpiry && hasLicenseExpiry && hasNoErrors;
}
