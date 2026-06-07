import { formatE164ForDisplay, parseE164 } from "@/shared/lib/phone-country";

export function formatPhoneForDisplay(rawOrDigits: string): string {
  // raw input в верификации — это либо полная E.164-строка из URL, либо
  // национальная часть. Для обратной совместимости с предыдущими вызовами
  // принимаем оба варианта.
  if (!rawOrDigits) return "";
  return formatE164ForDisplay(rawOrDigits);
}

export function parsePhoneFromSearch(phone: string | null): string {
  if (!phone) return "";
  // Сохраняем оригинал — E.164 без "+". Если в строке есть знак "+", убираем.
  return phone.replace(/^\+/, "").replace(/\D/g, "");
}

export { parseE164 };
