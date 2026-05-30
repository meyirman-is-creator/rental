/**
 * Палитра цветов статусов автомобилей.
 * Скопирована 1:1 из azv-motors-admin (src/shared/lib/cn.ts: getStatusColor),
 * чтобы цвета на карте механика совпадали с админкой.
 */
const STATUS_COLORS: Record<string, string> = {
  FREE: "#16a34a",
  PENDING: "#f59e0b",
  IN_USE: "#991b1b",
  SERVICE: "#f59e0b",
  DELIVERY_RESERVED: "#a855f7",
  DELIVERING_IN_PROGRESS: "#f59e0b",
  DELIVERING: "#f59e0b",
  OCCUPIED: "#991b1b",
  OWNER: "#6366F1",
  RESERVED: "#a855f7",
  SCHEDULED: "#a855f7",
};

const FALLBACK_COLOR = "#6B7280";

export function getMechanicStatusColor(status: string | null | undefined): string {
  if (!status) return FALLBACK_COLOR;
  const upper = status.toUpperCase();
  return STATUS_COLORS[upper] ?? FALLBACK_COLOR;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

export interface MarkerLabelColors {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
}

export function getMarkerLabelColors(statusColor: string): MarkerLabelColors {
  const rgb = hexToRgb(statusColor);
  if (!rgb) {
    return {
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      borderColor: "#e5e7eb",
      textColor: "#374151",
    };
  }
  const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
  const textColor = brightness > 128 ? "#000000" : "#FFFFFF";
  return {
    backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.95)`,
    borderColor: statusColor,
    textColor,
  };
}
