"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./scroll-down-hint.module.scss";

interface Props {
  /** aria-label кнопки. */
  ariaLabel: string;
  /**
   * CSS-селектор скролл-контейнера. По умолчанию `[data-scroll-container]`.
   * На /mechanic/inspection/{id}/flow таким маркером помечен `.wrap`
   * активного шага.
   */
  targetSelector?: string;
  /** Селектор футера для расчёта bottom-офсета. */
  footerSelector?: string;
  /**
   * Расстояние в px от низа скролл-контейнера, при котором подсказка
   * считается «уже на дне» и прячется.
   */
  threshold?: number;
}

// Плавающая подсказка-кнопка слева снизу. Если скролл-контейнер
// (по `targetSelector`) не достиг низа, рисуется акцент-кружок с
// шевроном; клик плавно докручивает контейнер до конца. У самого
// низа — скрывается.
//
// Bottom-offset подстраивается под футер по `footerSelector` — на
// /mechanic/inspection/{id}/flow футер position: fixed и без подгона
// хинт уезжал бы под кнопку «Далее». MutationObserver на body нужен,
// чтобы переподцепиться после смены шага (старый .wrap размонтируется,
// появляется новый).
export function ScrollDownHint({
  ariaLabel,
  targetSelector = "[data-scroll-container]",
  footerSelector = "[data-step-footer-root]",
  threshold = 24,
}: Props) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [footer, setFooter] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [bottomPx, setBottomPx] = useState(16);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sync = () => {
      setTarget(document.querySelector<HTMLElement>(targetSelector));
      setFooter(document.querySelector<HTMLElement>(footerSelector));
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [targetSelector, footerSelector]);

  useEffect(() => {
    if (!target) {
      setVisible(false);
      return;
    }
    const update = () => {
      const distance =
        target.scrollHeight - target.clientHeight - target.scrollTop;
      setVisible(distance > threshold);
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(target);
    return () => {
      target.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [target, threshold]);

  useEffect(() => {
    if (!footer) {
      setBottomPx(16);
      return;
    }
    const measure = () => {
      const rect = footer.getBoundingClientRect();
      setBottomPx(Math.round(rect.height) + 12);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(footer);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [footer]);

  const handleClick = () => {
    if (!target) return;
    target.scrollTo({ top: target.scrollHeight, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      className={`${styles.hint} ${visible ? styles.visible : ""}`}
      style={{ bottom: `calc(${bottomPx}px + env(safe-area-inset-bottom))` }}
      onClick={handleClick}
      aria-label={ariaLabel}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <ChevronDown size={20} strokeWidth={2.5} aria-hidden />
    </button>
  );
}
