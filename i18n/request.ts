import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { defaultLocale, type Locale, locales } from "./config";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const raw = cookieStore.get("locale")?.value;
  const locale: Locale = locales.includes(raw as Locale)
    ? (raw as Locale)
    : defaultLocale;

  const [common, clientList, clientMap, auth, authLogin, authLoginVerify, authRegistration, authRegistrationVerify, authRegistrationVerifyEmail, authRegistrationChangeEmail, authRegistrationSetEmail, authRegistrationFinish, authUploadDocument, authUploadDocumentPhoto, authUploadDocumentInformations, authUploadDocumentCertificates, authUploadDocumentFinish] =
    await Promise.all([
      import(`../messages/common/${locale}.json`).then((m) => m.default),
      import(`../messages/client-list/${locale}.json`).then((m) => m.default),
      import(`../messages/client-map/${locale}.json`).then((m) => m.default),
      import(`../messages/auth/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-login/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-login-verify/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-registration/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-registration-verify/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-registration-verify-email/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-registration-change-email/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-registration-set-email/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-registration-finish/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-upload-document/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-upload-document-photo/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-upload-document-informations/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-upload-document-certificates/${locale}.json`).then((m) => m.default),
      import(`../messages/auth-upload-document-finish/${locale}.json`).then((m) => m.default),
    ]);

  return {
    locale,
    messages: {
      common,
      clientList,
      clientMap,
      auth,
      authLogin,
      authLoginVerify,
      authRegistration,
      authRegistrationVerify,
      authRegistrationVerifyEmail,
      authRegistrationChangeEmail,
      authRegistrationSetEmail,
      authRegistrationFinish,
      authUploadDocument,
      authUploadDocumentPhoto,
      authUploadDocumentInformations,
      authUploadDocumentCertificates,
      authUploadDocumentFinish,
    },
  };
});
