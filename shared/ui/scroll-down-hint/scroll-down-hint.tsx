"use client";

import { useEffect, useRef, useState } from "react";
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
   * Минимальное расстояние «ещё непрочитано» в px. Меньше — контейнер
   * считаем фактически на дне, хинт не нужен.
   */
  threshold?: number;
  /**
   * Сколько px вниз пользователь должен прокрутить, чтобы дальше хинт
   * больше не возникал в этой сессии монтирования. Дефолт ловит даже
   * лёгкие тап-свайпы (трекпад/тач), но игнорирует микро-дрожание.
   */
  dismissAfterScroll?: number;
}

// Плавающая подсказка-кнопка слева снизу. Идея: одноразовый
// discoverability-нудж «снизу ещё что-то есть». Появляется, когда
// контейнер длиннее вьюпорта и пользователь стоит у самого верха.
// Любая осмысленная прокрутка вниз — навсегда прячет хинт до
// remount страницы. Скролл вверх ничего не возвращает: юзер уже знает.
//
// Раньше логика была «не у дна → показывать», поэтому на длинных
// списках хинт мигал каждый раз, когда листали обратно вверх. Это
// мешало.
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
  dismissAfterScroll = 24,
}: Props) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [footer, setFooter] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [bottomPx, setBottomPx] = useState(16);
  // Одноразовый «уже знаю» флаг. Сбрасывается, когда меняется target —
  // т.е. подцепился новый скролл-контейнер (новый шаг / новая страница).
  const [dismissed, setDismissed] = useState(false);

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

  // Новый target = новый контекст, dismissed сбрасываем. ref на инстанс
  // предотвращает лишний reset при стабильном target (effect мог
  // ре-фаерить из-за зависимостей).
  const lastTargetRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (lastTargetRef.current === target) return;
    lastTargetRef.current = target;
    setDismissed(false);
  }, [target]);

  useEffect(() => {
    if (!target) {
      setVisible(false);
      return;
    }
    if (dismissed) {
      setVisible(false);
      return;
    }
    // `wasAtTop`: рассчитываем eligibility только пока юзер у самой
    // макушки. Любой меняющий scrollTop события > dismissAfterScroll —
    // и больше не возвращаемся (через `dismissed`).
    const NEAR_TOP_PX = 8;
    const update = () => {
      const scrollTop = target.scrollTop;
      if (scrollTop > dismissAfterScroll) {
        setDismissed(true);
        setVisible(false);
        return;
      }
      const distance =
        target.scrollHeight - target.clientHeight - scrollTop;
      setVisible(scrollTop <= NEAR_TOP_PX && distance > threshold);
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(target);
    return () => {
      target.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [target, threshold, dismissAfterScroll, dismissed]);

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
    // Сам клик = «понял, есть низ» — тоже навсегда прячем.
    setDismissed(true);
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
