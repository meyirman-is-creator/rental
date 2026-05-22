export function getRestApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.azvmotors.kz/";
  return raw.replace(/\/?$/, "");
}

export function getWsApiOrigin(): string {
  return getRestApiOrigin().replace(/^http/i, "ws");
}
