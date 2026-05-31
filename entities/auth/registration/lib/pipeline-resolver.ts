import {
  REGISTRATION_PIPELINE,
  type RegistrationStepConfig,
} from "../model/registration-pipeline";
import type { RegistrationContext } from "../model/registration-context";
import { RegistrationStep } from "../model/registration-step";
import { isStepCompleted } from "../model/step-completion";
import type { User } from "../../me/model/types";

const STEP_ROUTE_MAP: Record<RegistrationStep, (user: User) => string> = {
  [RegistrationStep.ENTER_PHONE]: () => "/auth/registration",
  [RegistrationStep.VERIFY_PHONE]: () => "/auth/registration/verify-sms",
  [RegistrationStep.SIGN_CONTRACTS]: () => "/auth/registration/finish",
  [RegistrationStep.CHOOSE_CITIZENSHIP]: () => "/auth/upload-document",
  [RegistrationStep.PERSONAL_INFO]: (u) =>
    `/auth/upload-document/informations?citizen=${u.isCitizenKz ?? false}`,
  [RegistrationStep.UPLOAD_PHOTOS]: (u) =>
    `/auth/upload-document/photos?citizen=${u.isCitizenKz ?? false}`,
  [RegistrationStep.REVIEW_DOCUMENTS]: (u) => {
    const q = new URLSearchParams();
    q.set("citizen", String(u.isCitizenKz ?? false));
    return `/auth/upload-document/finish?${q.toString()}`;
  },
};

export function deriveContext(user: User | null): RegistrationContext {
  return {
    isCitizenKz: user?.isCitizenKz ?? null,
  };
}

export function resolveApplicableSteps(
  ctx: RegistrationContext
): RegistrationStepConfig[] {
  return REGISTRATION_PIPELINE.filter((s) => s.isApplicable(ctx));
}

export function getNextStep(
  current: RegistrationStep,
  ctx: RegistrationContext
): RegistrationStepConfig | null {
  const steps = resolveApplicableSteps(ctx);
  const idx = steps.findIndex((s) => s.step === current);
  return idx >= 0 && idx < steps.length - 1 ? steps[idx + 1] : null;
}

export function getPrevStep(
  current: RegistrationStep,
  ctx: RegistrationContext
): RegistrationStepConfig | null {
  const steps = resolveApplicableSteps(ctx);
  const idx = steps.findIndex((s) => s.step === current);
  return idx > 0 ? steps[idx - 1] : null;
}

export function getStepIndex(
  step: RegistrationStep,
  ctx: RegistrationContext
): number {
  return resolveApplicableSteps(ctx).findIndex((s) => s.step === step);
}

export function getTotalSteps(ctx: RegistrationContext): number {
  return resolveApplicableSteps(ctx).length;
}

export function getProgressPercent(
  step: RegistrationStep,
  ctx: RegistrationContext
): number {
  const idx = getStepIndex(step, ctx);
  const total = getTotalSteps(ctx);
  return total > 0 ? Math.round(((idx + 1) / total) * 100) : 0;
}

export function getStepBySlug(
  slug: string
): RegistrationStepConfig | undefined {
  return REGISTRATION_PIPELINE.find((s) => s.slug === slug);
}

export function getFirstIncompleteStep(
  user: User,
  ctx: RegistrationContext
): RegistrationStepConfig | null {
  const steps = resolveApplicableSteps(ctx);
  return steps.find((s) => !isStepCompleted(s.step, user)) ?? null;
}

export function getRedirectAfterLogin(user: User): string {
  const ctx = deriveContext(user);
  const step = getFirstIncompleteStep(user, ctx);
  if (!step) {
    return (user.role ?? "").toLowerCase() === "mechanic"
      ? "/mechanic/vehicles/map"
      : "/client/vehicles/map";
  }
  return STEP_ROUTE_MAP[step.step](user);
}

/**
 * Базовый URL шага. С `user` учитываются citizen и реальные маршруты приложения.
 * Без `user` — тот же маршрут с минимальным контекстом (например для ссылок до загрузки профиля).
 */
export function getStepRoute(
  config: RegistrationStepConfig,
  user?: User | null
): string {
  const u =
    user ??
    ({
      isCitizenKz: null,
    } as User);
  return STEP_ROUTE_MAP[config.step](u);
}
