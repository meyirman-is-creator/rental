import { getRestApiOrigin } from "@/shared/network";
import { authFetch, authGetJson } from "../../session/api/auth-http";
import { mapUserMePayload } from "../lib/map-user-me";
import type { GetMeWithServerTimeResult, User } from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function getMe(): Promise<User> {
  const raw = await authGetJson<Record<string, unknown>>(
    `${getRestApiOrigin()}/api/v2/auth/user/me`,
  );
  return mapUserMePayload(raw as Record<string, any>);
}

export async function getMeWithServerTime(): Promise<GetMeWithServerTimeResult> {
  const res = await authFetch(`${getRestApiOrigin()}/api/v2/auth/user/me`, {
    method: "GET",
  });
  const raw = (await res.json()) as Record<string, any>;
  const dateHeader = res.headers.get("Date");
  let serverTimeOffsetMs = 0;
  if (dateHeader) {
    const serverMs = new Date(dateHeader).getTime();
    serverTimeOffsetMs = Date.now() - serverMs;
  }
  return {
    user: mapUserMePayload(raw),
    serverTimeOffsetMs,
  };
}
