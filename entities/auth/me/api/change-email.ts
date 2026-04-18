import { getRestApiOrigin } from "@/shared/network";
import {
  authPostJson,
  authPostEmpty,
} from "../../session/api/auth-http";
import type { OperationResult } from "../../session/model/types";

export async function changeEmail(email: string): Promise<OperationResult> {
  const res = await authPostJson<{ message: string; email?: string }>(
    `${getRestApiOrigin()}/auth/change_email/request`,
    { new_email: email },
  );
  return { success: true, message: res.message ?? null };
}

export async function verifyEmailChange(
  code: string,
  email: string,
): Promise<OperationResult> {
  const res = await authPostJson<{ message: string }>(
    `${getRestApiOrigin()}/auth/change_email/verify`,
    { code, new_email: email },
  );
  return { success: true, message: res.message ?? null };
}

export async function resendEmailCode(): Promise<OperationResult> {
  await authPostEmpty(`${getRestApiOrigin()}/auth/resend_email_code/`);
  return { success: true, message: null };
}
