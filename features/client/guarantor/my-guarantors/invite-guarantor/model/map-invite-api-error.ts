/**
 * Совпадение с текстами detail в app/api_v2/guarantor/service.py (invite_guarantor, _validate_phone).
 */
export type InviteModalErrorKey =
  | "generic"
  | "network"
  | "badPhoneFormat"
  | "selfGuarantor"
  | "serviceUnavailable"
  | "duplicatePending"
  | "notUserRole"
  | "reciprocalGuarantor"
  | "alreadyGuarantor";

const DETAIL_TO_I18N_KEY: Record<string, InviteModalErrorKey> = {
  "Некорректный номер телефона. Ожидается 11 цифр, начинающихся с 7.":
    "badPhoneFormat",
  "Вы не можете назначить себя гарантом.": "selfGuarantor",
  "Услуга гаранта для вас недоступна.": "serviceUnavailable",
  "У вас уже есть активная заявка на этот номер.": "duplicatePending",
  "Этот пользователь не может стать гарантом.": "notUserRole",
  "Вы уже являетесь гарантом для этого пользователя.": "reciprocalGuarantor",
  "Этот пользователь уже является вашим гарантом.": "alreadyGuarantor",
};

export function inviteApiErrorToModalKey(
  apiMessage: string,
): InviteModalErrorKey {
  const trimmed = apiMessage.trim();
  const mapped = DETAIL_TO_I18N_KEY[trimmed];
  if (mapped) return mapped;
  if (
    /failed to fetch|networkerror|load failed|network request failed/i.test(
      apiMessage,
    )
  ) {
    return "network";
  }
  return "generic";
}
