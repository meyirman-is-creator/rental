import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

interface UrlSyncState {
  isCitizen: boolean;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  iin: string;
  passportNumber: string;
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
  if (state.dateOfBirth) params.set("birthDate", state.dateOfBirth);
  else params.delete("birthDate");
  if (state.iin) params.set("iin", state.iin);
  else params.delete("iin");
  if (state.passportNumber.trim()) params.set("passportNumber", state.passportNumber.trim());
  else params.delete("passportNumber");

  if (!state.isCitizen && state.passportExpiry) {
    params.set("passportExpiry", state.passportExpiry);
    params.set("idCardExpiry", state.passportExpiry);
  } else {
    params.delete("passportExpiry");
    params.delete("idCardExpiry");
  }

  router.replace(`/auth/upload-document/informations?${params.toString()}`, { scroll: false });
}
