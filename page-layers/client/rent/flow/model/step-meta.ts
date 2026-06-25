import type { RentalNextStep } from "@/entities/client/rent/flow";

// Подписи и позиции шагов клиентского rent v2.
// Источник истины о «закрытости» шага — серверный checklist; этот файл
// маппит next_step → человекочитаемая подпись и порядок для UI.

export const STEP_ORDER: RentalNextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
  "start",
  "photos.after.selfie",
  "photos.after.interior",
  "guide.read",
  "photos.after.exterior",
  "contract.return",
  "settle_debt",
  "complete",
];

// Шаги до момента, когда «аренда пошла». `contract.handover` (подпись
// appendix_7_1) на бэке автоматически переводит RESERVED → IN_USE. Шаг
// `start` оставлен как safety-fallback, если auto-старт не сработал.
export const BEFORE_PHASE_STEPS: RentalNextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
];

// Шаги после возврата машины (`POST /return/start` сдвинул pipeline в
// after-фазу). `guide.read` встаёт между фото салона и кузова —
// обязательное чтение «Завершения аренды» + автоматическое close_locks
// с бэка. `settle_debt` появляется только при `finalized_at IS NOT NULL`
// и отрицательном `effective_balance` (после подписи 7_2).
export const AFTER_PHASE_STEPS: RentalNextStep[] = [
  "photos.after.selfie",
  "photos.after.interior",
  "guide.read",
  "photos.after.exterior",
  "contract.return",
  "settle_debt",
  "complete",
];

export const BEFORE_STEPS: RentalNextStep[] = [...BEFORE_PHASE_STEPS];

export function stepIndex(step: RentalNextStep): number {
  return STEP_ORDER.indexOf(step);
}

// Какой массив шагов показывать в ProgressHeader для текущего шага.
// `start` сейчас не должен встречаться (auto-start через 7_1), но если
// бэк-гонка всё же его вернул — относим к before-фазе.
export function getPhaseSteps(step: RentalNextStep): RentalNextStep[] {
  if (step === "start") return BEFORE_PHASE_STEPS;
  if (BEFORE_PHASE_STEPS.includes(step)) return BEFORE_PHASE_STEPS;
  return AFTER_PHASE_STEPS;
}

// Карта «текущий шаг → i18n-ключи `title/desc`» для page-header.
export function stepHeaderKeys(
  step: RentalNextStep,
): { title: string; desc: string } | null {
  switch (step) {
    case "photos.before.selfie":
      return {
        title: "photo.before.selfie.title",
        desc: "photo.before.selfie.desc",
      };
    case "photos.before.exterior":
      return {
        title: "photo.before.exterior.title",
        desc: "photo.before.exterior.desc",
      };
    case "photos.before.interior":
      return {
        title: "photo.before.interior.title",
        desc: "photo.before.interior.desc",
      };
    case "photos.after.selfie":
      return {
        title: "photo.after.selfie.title",
        desc: "photo.after.selfie.desc",
      };
    case "photos.after.exterior":
      return {
        title: "photo.after.exterior.title",
        desc: "photo.after.exterior.desc",
      };
    case "photos.after.interior":
      return {
        title: "photo.after.interior.title",
        desc: "photo.after.interior.desc",
      };
    case "guide.read":
      return { title: "guide.title", desc: "guide.subtitle" };
    default:
      return null;
  }
}

// Прогресс шага в рамках текущей фазы (до/после старта аренды).
export function stepProgress(
  step: RentalNextStep,
): { current: number; total: number } {
  if (step === "start") {
    return {
      current: BEFORE_PHASE_STEPS.length,
      total: BEFORE_PHASE_STEPS.length,
    };
  }
  const beforeIdx = BEFORE_PHASE_STEPS.indexOf(step);
  if (beforeIdx >= 0) {
    return { current: beforeIdx + 1, total: BEFORE_PHASE_STEPS.length };
  }
  const afterIdx = AFTER_PHASE_STEPS.indexOf(step);
  if (afterIdx >= 0) {
    return { current: afterIdx + 1, total: AFTER_PHASE_STEPS.length };
  }
  return { current: 0, total: 0 };
}
