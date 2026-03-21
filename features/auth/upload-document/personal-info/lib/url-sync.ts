import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

interface UrlSyncState {
  isCitizen: boolean;
  firstName: string;
  lastName: string;
  patronymic: string;
  dateOfBirth: string;
  iin: string;
  passportNumber: string;
  driverLicenseExpiry: string;
  idCardExpiry: string;
  passportExpiry: string;
}

export function updateUrlFromForm(
  searchParams: URLSearchParams,
  state: UrlSyncState,
  router: AppRouterInstance
): void {
  const params = new URLSearchParams(searchParams.toString());
  params.set("citizen", String(state.isCitizen));

  if (state.firstName.trim()) params.set("firstName", state.firstName.trim());
  else params.delete("firstName");
  if (state.lastName.trim()) params.set("lastName", state.lastName.trim());
  else params.delete("lastName");
  if (state.patronymic.trim()) params.set("patronymic", state.patronymic.trim());
  else params.delete("patronymic");
  if (state.dateOfBirth) params.set("birthDate", state.dateOfBirth);
  else params.delete("birthDate");
  if (state.iin) params.set("iin", state.iin);
  else params.delete("iin");
  if (state.passportNumber.trim()) params.set("passportNumber", state.passportNumber.trim());
  else params.delete("passportNumber");
  if (state.driverLicenseExpiry) params.set("driverLicenseExpiry", state.driverLicenseExpiry);
  else params.delete("driverLicenseExpiry");

  const expiry = state.isCitizen ? state.idCardExpiry : state.passportExpiry;
  if (expiry) {
    params.set("idCardExpiry", expiry);
    params.set("passportExpiry", expiry);
  } else {
    params.delete("idCardExpiry");
    params.delete("passportExpiry");
  }

  router.replace(`/auth/upload-document/informations?${params.toString()}`, { scroll: false });
}
