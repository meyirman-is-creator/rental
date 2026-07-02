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
  "guide.read",
  "photos.after.exterior",
  "contract.return",
  "complete",
];

// Шаги до момента, когда «осмотр пошёл». Раньше последним шагом был
// явный `start` (кнопка «Начать осмотр»), но с auto-start'ом на бэке
// (см. `operations.sign_contract` + APPENDIX_7_1) подпись акта приёма-
// передачи сама транзитит осмотр в IN_USE — отдельный шаг не нужен.
// `start` оставлен в `STEP_REGISTRY` как safety-fallback на случай,
// когда preconditions auto-старта не выполнились (редко) — там есть
// special-case в `getPhaseSteps` и `stepProgress` ниже.
export const BEFORE_PHASE_STEPS: NextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
];

// Шаги после возврата машины: финальные фото, гайд, акт возврата, оценка.
// `guide.read` встаёт между фото салона и кузова — обязательное чтение
// инструкции «Завершение аренды» + автоматическое close_locks с бэка.
// Сценарий: механик фотографирует селфи, залезает в машину снимать
// сидения (двери открыты), затем выходит, читает гайд, по «Далее»
// двери закрываются, после этого снимает кузов.
export const AFTER_PHASE_STEPS: NextStep[] = [
  "photos.after.selfie",
  "photos.after.interior",
  "guide.read",
  "photos.after.exterior",
  "contract.return",
  "complete",
];

// Куда механик может вернуться кнопкой «Назад» внутри before-фазы —
// все 5 шагов before-фазы. Раньше `start` был отдельной (последней)
// точкой и его исключали `.slice(0, -1)`; теперь он убран из самого
// массива (auto-start), так что slice не нужен.
export const BEFORE_STEPS: NextStep[] = [...BEFORE_PHASE_STEPS];

export function stepIndex(step: NextStep): number {
  return STEP_ORDER.indexOf(step);
}

// Какой массив шагов показывать в ProgressHeader для текущего шага.
// `start` сейчас не должен встречаться (auto-start), но если бэк-гонка
// всё же его вернул — относим к before-фазе, чтобы прогресс не сошёл
// с ума.
export function getPhaseSteps(step: NextStep): NextStep[] {
  if (step === "start") return BEFORE_PHASE_STEPS;
  if (BEFORE_PHASE_STEPS.includes(step)) return BEFORE_PHASE_STEPS;
  return AFTER_PHASE_STEPS;
}

// Карта «текущий шаг → i18n-ключи `title/desc`». Используется
// `inspection-flow.tsx` для рендера заголовка шага в шапке страницы
// (рядом с кнопкой «Назад») — фото-шаги больше не дублируют title/desc
// в своём `<header>` внутри body. Возвращает `null` для шагов, где
// заголовок не нужен в page-header (контракты — свой docCard, start/
// complete/done — финальные экраны).
export function stepHeaderKeys(
  step: NextStep,
): { title: string; desc: string } | null {
  switch (step) {
    case "photos.before.selfie":
      return { title: "photo.before.selfie.title", desc: "photo.before.selfie.desc" };
    case "photos.before.exterior":
      return { title: "photo.before.exterior.title", desc: "photo.before.exterior.desc" };
    case "photos.before.interior":
      return { title: "photo.before.interior.title", desc: "photo.before.interior.desc" };
    case "photos.after.selfie":
      return { title: "photo.after.selfie.title", desc: "photo.after.selfie.desc" };
    case "photos.after.exterior":
      return { title: "photo.after.exterior.title", desc: "photo.after.exterior.desc" };
    case "photos.after.interior":
      return { title: "photo.after.interior.title", desc: "photo.after.interior.desc" };
    case "guide.read":
      // Title/subtitle гайда «Завершение аренды» — те же ключи, что
      // были внутри GuideCard'а. Здесь подняли их в page-header, чтобы
      // карточка не дублировала заголовок (как сделано в фото-шагах).
      return { title: "guide.title", desc: "guide.subtitle" };
    case "complete":
      // Финальный шаг: title/desc подняты в page-header, чтобы
      // complete-step body не дублировал заголовок.
      return { title: "complete.title", desc: "complete.desc" };
    default:
      return null;
  }
}

// Прогресс шага в рамках текущей фазы (до/после старта осмотра).
// Шкала 5/5 на последнем шаге before-фазы и на «Завершении» after-фазы —
// отдельные прогресс-бары, чтобы ожидание не выглядело огромным.
// `start` как safety-fallback идёт в конец before (5/5).
export function stepProgress(
  step: NextStep,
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
  // Неожиданный шаг — отдаём 0/0, ProgressHeader скроет пустую полоску.
  return { current: 0, total: 0 };
}
