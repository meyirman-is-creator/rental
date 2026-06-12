import type { LucideIcon } from "lucide-react";

export type Tone = "accent" | "danger" | "info";

export type Action =
  | { kind: "whatsapp"; href: string; label: string }
  | { kind: "route"; href: string; label: string }
  | null;

export interface BannerVariant {
  /** Стабильный ключ для React и для сброса collapse-state при смене варианта. */
  key: string;
  tone: Tone;
  icon: LucideIcon;
  title: string;
  description: string;
  /** Текст причины из `application.reason` — рендерится в развёрнутом виде. */
  reason?: string | null;
  action: Action;
}

export const WHATSAPP_SUPPORT_URL = "https://wa.me/77066070006";
