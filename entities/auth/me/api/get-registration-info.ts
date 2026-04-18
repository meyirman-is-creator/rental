import { getRestApiOrigin } from "@/shared/network";
import { authGetJson } from "../../session/api/auth-http";
import {
  mapUserMePayload,
  mapUserMeToApplication,
  mapUserMeToRegistrationInfo,
} from "../lib/map-user-me";
import type { RegistrationInfo } from "../model/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function getRegistrationInfo(): Promise<RegistrationInfo> {
  const raw = await authGetJson<Record<string, unknown>>(
    `${getRestApiOrigin()}/api/v2/auth/user/me`,
  );
  const r = raw as Record<string, any>;
  const u = mapUserMePayload(r);
  const app = mapUserMeToApplication(r, u.id);
  return mapUserMeToRegistrationInfo(u, app);
}
