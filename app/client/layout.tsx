"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  ClientAppHeaderProvider,
  useClientAppHeader,
} from "@/shared/lib/client-app-header";
import { ClientMapSupports } from "@/widgets/client/supports";
import { ClientStatusBanner } from "@/widgets/client/common/status-banner";
import { ClientBottomNav } from "@/widgets/client/navbar";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/shared/ui/pull-to-refresh";
import styles from "./layout.module.scss";

function ClientAppHeaderBar() {
  const { title, left, right } = useClientAppHeader();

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

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const user = useAppSelector(selectUser);
  const unreadNotificationsCount = user?.unreadNotificationsCount ?? 0;
  const menuUnreadDot = unreadNotificationsCount > 0;

  const [supportOpen, setSupportOpen] = useState(false);

  const isRentalFlow =
    pathname.includes("/before-rental") ||
    pathname.includes("/rental") ||
    pathname.includes("/after-rental") ||
    pathname.includes("/delivery") ||
    /^\/client\/rent\/[^/]+\/flow(?:\/|$)/.test(pathname);

  const isRentOverview = /^\/client\/rent\/[^/]+(?:\/|$)/.test(pathname);
  // Story-sticker — отдельный флоу, где юзер делает фото + виджеты. Низ
  // экрана занят share-row кнопками и safe-area, а bottom-nav только
  // мешает — прячем.
  const isStoryStickerFlow = /\/drive\/story-sticker(?:\/|$)/.test(pathname);
  // Profile edit + подстраницы reupload: свой сценарий, без нижнего чрома,
  // чтобы Step-компоненты и «Перезагрузить» не перекрывались баннером/навбаром.
  const isProfileEdit = pathname.startsWith("/client/profile/edit");

  const isMapActive = pathname === "/client/vehicles/map";
  const isListActive = pathname === "/client/vehicles/list";

  const pull = usePullToRefresh({ enabled: !isMapActive });

  return (
    <div className={styles.layout}>
      <PullToRefreshIndicator
        state={pull.state}
        pullDistance={pull.pullDistance}
        progress={pull.progress}
      />
      <ClientAppHeaderProvider>
        {!isRentalFlow && !isRentOverview && !isListActive && !isMapActive && <ClientAppHeaderBar />}

        <main
          className={`${styles.content} ${isMapActive ? styles.contentOnMap : ""}`}
        >
          {children}
        </main>

        {!isRentalFlow && !isRentOverview && !isProfileEdit && <ClientStatusBanner />}

        {!isRentalFlow && !isStoryStickerFlow && !isProfileEdit && (
          <ClientBottomNav
            onSupportClick={() => setSupportOpen(true)}
            menuUnreadDot={menuUnreadDot}
          />
        )}

        {!isRentalFlow && (
          <ClientMapSupports
            open={supportOpen}
            onClose={() => setSupportOpen(false)}
          />
        )}
      </ClientAppHeaderProvider>
    </div>
  );
}
