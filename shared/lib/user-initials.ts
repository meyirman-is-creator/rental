export function getUserInitials(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
): string {
  const f = firstName?.trim()?.[0]?.toUpperCase();
  const l = lastName?.trim()?.[0]?.toUpperCase();
  return `${f ?? ""}${l ?? ""}` || "";
}
