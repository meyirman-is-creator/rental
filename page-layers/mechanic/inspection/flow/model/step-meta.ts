import type { NextStep } from "@/entities/mechanic/inspection/v2";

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

export const BEFORE_STEPS: NextStep[] = [
  "contract.main",
  "photos.before.selfie",
  "photos.before.exterior",
  "photos.before.interior",
  "contract.handover",
];

export function stepIndex(step: NextStep): number {
  return STEP_ORDER.indexOf(step);
}
