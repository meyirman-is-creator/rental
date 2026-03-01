export type StencilType = "rect" | "circle" | "rect+circle" | "image" | "none";

export interface StencilConfig {
  type: StencilType;
  rect?: {
    aspect?: number;
    widthPct?: number;
    borderRadiusPct?: number;
    offsetYPct?: number;
  };
  circle?: {
    diameterPct?: number;
    offsetYPct?: number;
  };
  image?: {
    source: unknown;
    widthPct?: number;
    offsetYPct?: number;
    guideText?: string;
  };
}
