import type { NextStep } from "@/entities/mechanic/inspection/flow";

// Подписи и позиции шагов pipeline. Используются:
//  - ProgressHeader (label + N/total)
//  - локальная UI-позиция степпера (массив before-шагов для «Назад»)
//
// Источник истины о «закрытости» шага всё равно serverный checklist;
// этот файл только маппит next_step -> человекочитаемая подпись и порядок.

export const STEP_ORDER: NextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
  "start",
  "photos.after.selfie",
  "photos.after.interior",
  "photos.after.exterior",
  "contract.return",
  "complete",
];

// Шаги до момента, когда «осмотр пошёл» — клиент получает машину после
// `start`. Включает сам `start`, поэтому ProgressHeader на нём показывает
// 6/6 — финальное действие перед физической передачей машины.
export const BEFORE_PHASE_STEPS: NextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
  "start",
];

// Шаги после возврата машины: финальные фото, акт возврата, оценка.
export const AFTER_PHASE_STEPS: NextStep[] = [
  "photos.after.selfie",
  "photos.after.interior",
  "photos.after.exterior",
  "contract.return",
  "complete",
];

// Куда механик может вернуться кнопкой «Назад» внутри before-фазы.
// Это подмножество BEFORE_PHASE_STEPS без `start`, потому что кнопка
// «Начать осмотр» — конечная точка пред-фазы и шагать дальше неё назад
// не имеет смысла.
export const BEFORE_STEPS: NextStep[] = BEFORE_PHASE_STEPS.slice(0, -1);

export function stepIndex(step: NextStep): number {
  return STEP_ORDER.indexOf(step);
}

// Какой массив шагов показывать в ProgressHeader для текущего шага.
// `start` входит в before-фазу (последний шаг), `complete` — в after.
export function getPhaseSteps(step: NextStep): NextStep[] {
  if (BEFORE_PHASE_STEPS.includes(step)) return BEFORE_PHASE_STEPS;
  return AFTER_PHASE_STEPS;
}

// Прогресс шага в рамках текущей фазы (до/после старта осмотра).
// Шкала 6/6 на «Начало осмотра» и 5/5 на «Завершение» — отдельные
// прогресс-бары, чтобы ожидание не выглядело огромным (11 шагов).
export function stepProgress(
  step: NextStep,
): { current: number; total: number } {
  const beforeIdx = BEFORE_PHASE_STEPS.indexOf(step);
  if (beforeIdx >= 0) {
    return { current: beforeIdx + 1, total: BEFORE_PHASE_STEPS.length };
  }
  const afterIdx = AFTER_PHASE_STEPS.indexOf(step);
  if (afterIdx >= 0) {
    return { current: afterIdx + 1, total: AFTER_PHASE_STEPS.length };
  }
  // Неожиданный шаг — отдаём 0/0, ProgressHeader скроет пустую полоску.
  return { current: 0, total: 0 };
}
