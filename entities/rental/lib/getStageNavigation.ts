import { RENTAL_PIPELINE } from "../model/rental-pipeline";
import { RentalStage } from "../model/types";

export function getStageIndex(stage: RentalStage): number {
  return RENTAL_PIPELINE.findIndex((s) => s.stage === stage);
}

export function getRouteForStage(stage: RentalStage): string {
  return RENTAL_PIPELINE.find((s) => s.stage === stage)?.route ?? "/client/map";
}

export function getNextStage(current: RentalStage): RentalStage | null {
  const idx = getStageIndex(current);
  if (idx < 0 || idx >= RENTAL_PIPELINE.length - 1) return null;
  return RENTAL_PIPELINE[idx + 1].stage;
}

export function getPrevStage(current: RentalStage): RentalStage | null {
  const idx = getStageIndex(current);
  if (idx <= 0) return null;
  return RENTAL_PIPELINE[idx - 1].stage;
}

export function getStageConfig(stage: RentalStage) {
  return RENTAL_PIPELINE.find((s) => s.stage === stage) ?? null;
}

export function getTotalStages(): number {
  return RENTAL_PIPELINE.length;
}

export function getProgressPercent(stage: RentalStage): number {
  const idx = getStageIndex(stage);
  if (idx < 0) return 0;
  return Math.round(((idx + 1) / RENTAL_PIPELINE.length) * 100);
}
