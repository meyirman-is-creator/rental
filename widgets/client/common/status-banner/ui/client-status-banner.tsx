"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ExternalLink } from "lucide-react";
import {
  useStatusBannerVariant,
  useUserStatusSync,
  type BannerVariant,
} from "@/features/client/common/status-banner";
import styles from "./client-status-banner.module.scss";

/**
 * Единственная точка монтирования status-banner'а. Сам поднимает WS-подписку
 * на `/ws/auth/user/status` и вычисляет variant. Если variant === null —
 * не рендерит ничего и тем самым не съедает место под `bottomNav`.
 *
 * Виджет умышленно одноуровневый — только полоса (.stripRow). Никаких
 * раскрывающихся карточек/модалок: всё, что нужно сообщить пользователю,
 * умещается в заголовке + одной CTA-кнопке.
 */
export function ClientStatusBanner() {
  useUserStatusSync();
  const variant = useStatusBannerVariant();

  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Прокидываем фактическую высоту виджета в --status-banner-h, чтобы
  // .content в layout мог сделать ровно такой же padding-bottom.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const el = wrapRef.current;
    if (!el) {
      html.style.setProperty("--status-banner-h", "0px");
      return;
    }
    const update = () => {
      const h = el.getBoundingClientRect().height;
      html.style.setProperty("--status-banner-h", `${Math.round(h)}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      html.style.setProperty("--status-banner-h", "0px");
    };
  }, [variant?.key]);

  // На смене варианта (например, апрув МВД) фокус-стейты сбрасываем —
  // иначе у CTA остаётся hover/active с прошлого тона.
  useEffect(() => {
    wrapRef.current?.blur();
  }, [variant?.key]);

  if (!variant) return null;
  return <Banner ref={wrapRef} variant={variant} />;
}

interface BannerProps {
  variant: BannerVariant;
}

const Banner = ({
  variant,
  ref,
}: BannerProps & { ref: React.Ref<HTMLDivElement> }) => {
  const router = useRouter();
  const Icon = variant.icon;
  const action = variant.action;

  const handleRouteCta = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!action || action.kind !== "route") return;
    e.preventDefault();
    router.push(action.href);
  };

  return (
    <div
      ref={ref}
      className={clsx(styles.wrap, styles[`tone_${variant.tone}`])}
      role="status"
      aria-live="polite"
    >
      <span className={styles.strip} aria-hidden />
      <div className={styles.stripRow}>
        <span className={styles.iconPill} aria-hidden>
          <Icon size={18} strokeWidth={2} />
          {variant.tone !== "danger" ? (
            <span className={styles.iconPulse} />
          ) : null}
        </span>
        <span className={styles.stripTitle}>{variant.title}</span>
        {action ? (
          <span className={styles.cta}>
            {action.kind === "whatsapp" ? (
              <a
                className={styles.ctaLink}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {action.label}
                <ExternalLink size={14} strokeWidth={2} aria-hidden />
              </a>
            ) : (
              <a
                className={styles.ctaLink}
                href={action.href}
                onClick={handleRouteCta}
              >
                {action.label}
              </a>
            )}
          </span>
        ) : null}
      </div>
    </div>
  );
};
