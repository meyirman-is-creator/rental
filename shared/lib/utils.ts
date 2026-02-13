import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getStatusColor(status: string): string {
  const statusUpper = status.toUpperCase();

  const colors: Record<string, string> = {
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

  return colors[statusUpper] || "#6B7280";
}

export function getStatusLabel(status: string): string {
  const statusUpper = status.toUpperCase();
  const labels: Record<string, string> = {
    FREE: "Свободен",
    PENDING: "На осмотре",
    IN_USE: "В аренде",
    SERVICE: "На сервисе",
    DELIVERY_RESERVED: "Забронирован",
    DELIVERING_IN_PROGRESS: "В доставке",
    DELIVERING: "В доставке",
    OCCUPIED: "Занят",
    OWNER: "У владельца",
    RESERVED: "Зарезервирован",
    SCHEDULED: "Забронирован",
  };
  return labels[statusUpper] || status;
}

export function formatPrice(price: number): string {
  return price.toLocaleString("ru-KZ") + " ₸";
}
