"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  MechanicAppHeaderProvider,
  useMechanicAppHeader,
} from "@/shared/lib/mechanic-app-header";
import { useMechanicFleet } from "@/entities/mechanic/vehicle";
import { MechanicBottomNav } from "@/widgets/mechanic/navbar";
import { MechanicSupport } from "@/widgets/mechanic/support";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/shared/ui/pull-to-refresh";
import styles from "./layout.module.scss";

// Маршруты, где app-header вообще не монтируется (мерцает на карте,
// перекрывает свой собственный шаг-хедер на странице осмотра).
const HEADER_DISABLED_PATHS = new Set<string>([
  "/mechanic/vehicles/map",
]);
// Префиксы динамических маршрутов, где app-header тоже не нужен.
// /mechanic/inspection/{id} (active overview) и /{id}/flow (шаги)
// рисуют собственный хедер/back-кнопку — глобальный app-header
// дублирует и мерцает поверх них при loading-стейтах.
const HEADER_DISABLED_PREFIXES = ["/mechanic/inspection/"];

// Регекспы маршрутов, где скрываем нижний нав. На пошаговом flow осмотра
// нужен фокусный полноэкранный режим: primary-кнопка шага должна быть
// под пальцем, а не уезжать за фиксированный MechanicBottomNav.
const BOTTOM_NAV_DISABLED_PATTERNS: RegExp[] = [
  /^\/mechanic\/inspection\/[^/]+\/flow(?:\/|$)/,
];

function MechanicAppHeaderBar() {
  const { title, left, right, hidden } = useMechanicAppHeader();

  if (hidden) return null;

  return (
    <header className={styles.appHeader}>
      <div className={styles.appHeaderLeft}>
        {left ?? <div className={styles.appHeaderLeftSpacer} aria-hidden />}
      </div>
      <h1 className={styles.appHeaderTitle}>{title}</h1>
      <div className={styles.appHeaderRight}>{right}</div>
    </header>
  );
}

function MechanicLayoutInner({ children }: { children: React.ReactNode }) {
  const [supportOpen, setSupportOpen] = useState(false);
  const pathname = usePathname();
  const { hidden: headerHiddenByPage } = useMechanicAppHeader();
  const headerDisabled =
    HEADER_DISABLED_PATHS.has(pathname ?? "") ||
    HEADER_DISABLED_PREFIXES.some((p) => (pathname ?? "").startsWith(p));
  const bottomNavDisabled = BOTTOM_NAV_DISABLED_PATTERNS.some((re) =>
    re.test(pathname ?? "")
  );

  useMechanicFleet();
  // Pull-to-refresh «потяни сверху вниз → reload». Удобный ручной
  // refresh без отдельной кнопки. На карте механика отключён — там
  // reload вешается на отдельную кнопку в ZoomControls, симметрично
  // клиентской карте, чтобы жест сверху не конфликтовал с картой.
  const isMechanicMapActive = pathname === "/mechanic/vehicles/map";
  const pull = usePullToRefresh({ enabled: !isMechanicMapActive });

  // На страницах без app-header (fleet-list через setHeader hidden,
  // inspection flow через префикс) контент упирается в system UI
  // iPhone — добавляем safe-area top. На карте отступ не нужен.
  const headerAbsent = headerDisabled || headerHiddenByPage;
  const contentNeedsSafeAreaTop = headerAbsent && !isMechanicMapActive;

  return (
    <div className={styles.layout}>
      <PullToRefreshIndicator
        state={pull.state}
        pullDistance={pull.pullDistance}
        progress={pull.progress}
      />
      {headerDisabled ? null : <MechanicAppHeaderBar />}
      <main
        className={`${styles.content}${
          contentNeedsSafeAreaTop ? ` ${styles.contentSafeTop}` : ""
        }`}
      >
        {children}
      </main>
      {bottomNavDisabled ? null : (
        <MechanicBottomNav onSupportClick={() => setSupportOpen(true)} />
      )}
      <MechanicSupport
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}

export default function MechanicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MechanicAppHeaderProvider>
      <MechanicLayoutInner>{children}</MechanicLayoutInner>
    </MechanicAppHeaderProvider>
  );
}
