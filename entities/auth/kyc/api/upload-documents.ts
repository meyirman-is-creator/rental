import { getRestApiOrigin } from "@/shared/network";
import { authPatchFormData } from "../../session/api/auth-http";
import { getMyApplication } from "../../me/api/get-application";
import type { Application } from "../../me/model/types";
import type { DocumentUploadInput } from "../model/types";

function toDateOnly(v: string | null | undefined): string | null {
  if (v == null) return null;
  const s = v.trim();
  if (!s) return null;
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : s;
}

const DATE_FIELDS = new Set([
  "birthDate",
  "idCardExpiry",
  "driversLicenseExpiry",
]);

function cleanDocumentInput(
  input: DocumentUploadInput,
): Record<string, string | boolean | null> {
  const keys: (keyof DocumentUploadInput)[] = [
    "firstName",
    "lastName",
    "middleName",
    "birthDate",
    "iin",
    "passportNumber",
    "idCardExpiry",
    "driversLicenseExpiry",
    "email",
    "isCitizenKz",
    "documentFrontUrl",
    "documentBackUrl",
    "driversLicenseUrl",
    "selfieWithLicenseUrl",
    "selfieUrl",
    "psychNeurologyCertificateUrl",
    "pensionContributionsCertificateUrl",
  ];
  const out: Record<string, string | boolean | null> = {};
  for (const k of keys) {
    const v = input[k];
    if (v !== undefined) {
      out[k] = DATE_FIELDS.has(k)
        ? toDateOnly(v as string)
        : (v as string | boolean | null);
    }
  }
  return out;
}

const URL_FIELD_TO_FORM: Partial<Record<keyof DocumentUploadInput, string>> = {
  documentFrontUrl: "id_front",
  documentBackUrl: "id_back",
  driversLicenseUrl: "drivers_license",
  selfieWithLicenseUrl: "selfie_with_license",
  selfieUrl: "selfie",
  psychNeurologyCertificateUrl: "psych_neurology_certificate",
  pensionContributionsCertificateUrl: "pension_contributions_certificate",
};

const TEXT_FIELD_TO_FORM: Partial<Record<keyof DocumentUploadInput, string>> = {
  firstName: "first_name",
  lastName: "last_name",
  middleName: "middle_name",
  birthDate: "birth_date",
  iin: "iin",
  passportNumber: "passport_number",
  idCardExpiry: "id_card_expiry",
  driversLicenseExpiry: "drivers_license_expiry",
  email: "email",
};

async function appendFileFromUrl(
  fd: FormData,
  field: string,
  url: string | null | undefined,
): Promise<void> {
  if (!url?.trim()) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch document file: ${field}`);
  const blob = await res.blob();
  const name = url.split("/").pop()?.split("?")[0] || "upload.bin";
  fd.append(
    field,
    new File([blob], name, {
      type: blob.type || "application/octet-stream",
    }),
  );
}

export async function uploadDocuments(
  input: DocumentUploadInput,
  options?: { overwrite?: boolean },
): Promise<Application> {
  const cleaned = cleanDocumentInput(input);
  const fd = new FormData();

  for (const [k, formKey] of Object.entries(URL_FIELD_TO_FORM)) {
    const key = k as keyof DocumentUploadInput;
    const val = cleaned[key];
    if (typeof val === "string" && val) {
      await appendFileFromUrl(fd, formKey, val);
    }
  }

  for (const [k, formKey] of Object.entries(TEXT_FIELD_TO_FORM)) {
    const key = k as keyof DocumentUploadInput;
    const val = cleaned[key];
    if (val !== undefined && val !== null && val !== "") {
      fd.append(formKey, String(val));
    }
  }

  if (cleaned.isCitizenKz !== undefined && cleaned.isCitizenKz !== null) {
    fd.append("is_citizen_kz", cleaned.isCitizenKz ? "true" : "false");
  }

  fd.append("overwrite", options?.overwrite ? "true" : "false");

  await authPatchFormData(
    `${getRestApiOrigin()}/api/v2/auth/upload_documents`,
    fd,
  );

  const app = await getMyApplication();
  if (!app) throw new Error("Failed to load application after upload");
  return app;
}
