import type { StencilConfig } from "@/shared/types/stencil";

/** Rectangle for documents (ID, passport, driver license). */
export const DOCUMENT_STENCIL: StencilConfig = {
  type: "rect",
  rect: {
    aspect: 1.58,
    widthPct: 85,
    borderRadiusPct: 3,
    offsetYPct: 0,
  },
};

/** Circle for selfie (face only). */
export const SELFIE_STENCIL: StencilConfig = {
  type: "circle",
  circle: {
    diameterPct: 65,
    offsetYPct: -5,
  },
};

/** Combined rect + circle for selfie with document. */
export const SELFIE_WITH_DOCUMENT_STENCIL: StencilConfig = {
  type: "rect+circle",
  rect: {
    aspect: 1.58,
    widthPct: 56,
    borderRadiusPct: 3,
    offsetYPct: 21,
  },
  circle: {
    diameterPct: 60,
    offsetYPct: -8,
  },
};

/** Selfie стенсил для механика при осмотре. Слегка крупнее auth-овала
 * (face + плечи, не только лицо) — фон видим, чтобы было понятно, что
 * селфи именно на фоне машины. */
export const MECHANIC_SELFIE_STENCIL: StencilConfig = {
  type: "circle",
  circle: {
    diameterPct: 70,
    offsetYPct: -4,
  },
};
