export type SaveableField =
  | "firstName"
  | "lastName"
  | "dateOfBirth"
  | "passportExpiry"
  | "passportNumber"
  | "iin";

export type InputOverrides = Partial<{
  dateOfBirth: string;
  passportExpiry: string;
}>;

export interface FormState {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  passportExpiry: string;
  passportNumber: string;
  iin: string;
  isCitizen: boolean;
}

export function buildPartialInput(
  field: SaveableField,
  state: FormState
): Record<string, string | boolean | null> {
  const empty = (s: string) => (s.trim() || null) as string | null;
  switch (field) {
    case "firstName":
      return { firstName: empty(state.firstName) };
    case "lastName":
      return { lastName: empty(state.lastName) };
    case "dateOfBirth":
      return { birthDate: state.dateOfBirth || null };
    case "passportExpiry":
      return { idCardExpiry: state.passportExpiry || null };
    case "passportNumber":
      return { passportNumber: empty(state.passportNumber) };
    case "iin":
      return { iin: state.iin.replace(/\D/g, "") || null };
    default:
      return {};
  }
}

export function buildPartialInputFromOverrides(
  overrides: InputOverrides
): Record<string, string | boolean | null> {
  const out: Record<string, string | null> = {};
  if (overrides.dateOfBirth !== undefined) out.birthDate = overrides.dateOfBirth || null;
  if (overrides.passportExpiry !== undefined) out.idCardExpiry = overrides.passportExpiry || null;
  return out;
}

export function buildInput(state: FormState): Record<string, string | boolean | null | undefined> {
  const input: Record<string, string | boolean | null | undefined> = {
    firstName: state.firstName.trim() || null,
    lastName: state.lastName.trim() || null,
    middleName: null,
    birthDate: state.dateOfBirth || null,
    driversLicenseExpiry: null,
    idCardExpiry: null,
    isCitizenKz: state.isCitizen,
  };
  if (state.isCitizen) {
    input.iin = state.iin.replace(/\D/g, "") || null;
  } else {
    input.passportNumber = state.passportNumber.trim() || null;
    input.idCardExpiry = state.passportExpiry || null;
  }
  return input;
}
