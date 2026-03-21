import {
  validateInformationsField,
  type InformationsFieldName,
} from "@/features/auth/upload-document/validation";
import { uploadDocuments, updateMeCachePartial } from "@/entities/auth";
import {
  buildPartialInput,
  buildPartialInputFromOverrides,
  type SaveableField,
  type InputOverrides,
  type FormState,
} from "./build-payload";

interface SaveOnBlurDeps {
  state: FormState;
  isValid: boolean;
  onSaveError: (msg: string | null) => void;
  onUrlUpdate: () => void;
}

function isPartialPayloadValid(
  payload: Record<string, string | boolean | null>,
  isCitizen: boolean,
  birthDate: string
): boolean {
  const v = (name: InformationsFieldName, value: string) =>
    !validateInformationsField(name, value, { isCitizen, birthDate });
  const str = (x: unknown) => (x != null && typeof x === "string" ? x : "");

  if ("firstName" in payload && !v("firstName", str(payload.firstName))) return false;
  if ("lastName" in payload && !v("lastName", str(payload.lastName))) return false;
  if ("birthDate" in payload && !v("dateOfBirth", str(payload.birthDate))) return false;
  if ("driversLicenseExpiry" in payload && !v("driverLicenseExpiry", str(payload.driversLicenseExpiry))) return false;
  if ("idCardExpiry" in payload) {
    const val = str(payload.idCardExpiry);
    if (!v(isCitizen ? "idCardExpiry" : "passportExpiry", val)) return false;
  }
  if ("passportNumber" in payload && !v("passportNumber", str(payload.passportNumber))) return false;
  if ("iin" in payload && !v("iin", str(payload.iin))) return false;
  return true;
}

export function saveOnBlur(
  fieldOrOverrides: SaveableField | InputOverrides | undefined,
  deps: SaveOnBlurDeps
): void {
  if (!fieldOrOverrides) return;
  const { state, isValid, onSaveError, onUrlUpdate } = deps;
  onSaveError(null);

  let payload: Record<string, string | boolean | null>;

  if (typeof fieldOrOverrides === "string") {
    payload = buildPartialInput(fieldOrOverrides, state);
  } else if (typeof fieldOrOverrides === "object") {
    const overrides = fieldOrOverrides;
    if (
      overrides.dateOfBirth === undefined &&
      overrides.passportExpiry === undefined &&
      overrides.idCardExpiry === undefined &&
      overrides.driverLicenseExpiry === undefined
    ) {
      return;
    }
    payload = buildPartialInputFromOverrides(overrides);
  } else {
    return;
  }

  if (Object.keys(payload).length === 0) return;
  if (!isPartialPayloadValid(payload, state.isCitizen, state.dateOfBirth)) return;

  uploadDocuments(payload)
    .then(() => {
      updateMeCachePartial({
        isInformationsFilled: isValid,
        firstName: state.firstName.trim() || null,
        lastName: state.lastName.trim() || null,
        patronymic: state.patronymic.trim() || null,
        iin: state.iin || null,
        passportNumber: state.passportNumber.trim() || null,
        birthDate: state.dateOfBirth || null,
        driverLicenseExpiry: state.driverLicenseExpiry || null,
        idCardExpiry: state.isCitizen ? state.idCardExpiry || null : null,
        passportExpiry: !state.isCitizen ? state.passportExpiry || null : null,
      });
      onUrlUpdate();
    })
    .catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      onSaveError(msg || "Ошибка сохранения");
    });
}
