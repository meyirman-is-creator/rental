import React from "react";
import styles from "./logo-widget.module.scss";

// Всегда присутствует на карточке, всегда сверху по центру, не редактируется
// и не участвует в drag/add/remove. Размеры — px от натуральных 1080×1920:
// один и тот же компонент рендерится и в превью (через CSS transform:
// scale), и в офскрин 1080×1920 (см. StoryCanvas). Никаких rem/vw.
export function LogoWidget() {
  return (
    <div className={styles.wrap} aria-label="AZ MOTORS">
      <span className={styles.mark}>AZ MOTORS</span>
    </div>
  );
}
