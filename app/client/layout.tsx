"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  MdMap,
  MdList,
  MdMenu,
  MdClose,
  MdChevronRight,
  MdDirectionsCar,
  MdAccountBalanceWallet,
  MdFormatListBulleted,
  MdSecurity,
  MdHeadsetMic,
  MdNotifications,
  MdGavel,
  MdLanguage,
  MdCheck,
  MdLogout,
  MdAdd,
  MdPerson,
} from "react-icons/md";
import { useTranslations, useLocale } from "next-intl";
import { locales, type Locale } from "@/i18n/config";
import { setLocale, LOCALE_LABELS } from "@/shared/lib/locale";
import { clearTokens } from "@/entities/auth";
import { useVehiclesSubscription } from "@/entities/client";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { clearUser } from "@/entities/auth/model/authSlice";
import { selectUser } from "@/entities/auth/model/selectors";
import type { User } from "@/entities/auth";
import styles from "./layout.module.scss";

const LOCALE_FLAGS: Record<Locale, string> = {
  ru: "RU",
  kz: "KZ",
  en: "EN",
  zh: "ZH",
};

function displayUserName(user: User | null): string {
  if (!user) return "---";
  const parts = [user.firstName, user.lastName].filter(Boolean);
  if (parts.length) return parts.join(" ");
  if (user.phone) return user.phone;
  if (user.email) return user.email;
  return "---";
}

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");
  const currentLocale = useLocale() as Locale;
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  useVehiclesSubscription();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const notificationCount = 0;

  const isRentalFlow =
    pathname.includes("/before-rental") ||
    pathname.includes("/rental") ||
    pathname.includes("/after-rental") ||
    pathname.includes("/delivery");

  const isMapActive = pathname === "/client/map";
  const isListActive = pathname === "/client/list";
  const isTopUpActive = pathname === "/client/top-up";
  const isNotificationsActive = pathname === "/client/notifications";
  const isProfileActive = pathname === "/client/profile";

  const userInitial = user?.firstName?.[0]?.toUpperCase() ?? "";

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
    setLangOpen(false);
  }, []);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSidebar();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeSidebar]);

  const handleLocaleChange = (locale: Locale) => {
    if (locale !== currentLocale) {
      setLocale(locale);
    }
  };

  const menuItems = [
    { label: t("sidebar.trips"), icon: <MdDirectionsCar size={22} />, href: "#" },
    { label: t("sidebar.myCars"), icon: <MdDirectionsCar size={22} />, href: "#" },
    { label: t("sidebar.wallet"), icon: <MdAccountBalanceWallet size={22} />, href: "#" },
    { label: t("sidebar.carList"), icon: <MdFormatListBulleted size={22} />, href: "/client/list" },
    { label: t("sidebar.guarantor"), icon: <MdSecurity size={22} />, href: "#" },
    { label: t("sidebar.support"), icon: <MdHeadsetMic size={22} />, href: "#" },
    { label: t("sidebar.notifications"), icon: <MdNotifications size={22} />, href: "#" },
    { label: t("sidebar.rules"), icon: <MdGavel size={22} />, href: "#" },
  ];

  return (
    <div className={styles.layout}>
      {/* Hamburger button */}
      {!isRentalFlow && (
        <button
          type="button"
          className={styles.hamburger}
          onClick={() => setSidebarOpen(true)}
          aria-label={t("sidebar.openMenu")}
        >
          <MdMenu size={26} />
        </button>
      )}

      {/* Sidebar backdrop */}
      <div
        className={`${styles.sidebarBackdrop} ${sidebarOpen ? styles.sidebarBackdropOpen : ""}`}
        onClick={closeSidebar}
        aria-hidden
      />

      {/* Sidebar panel */}
      <aside
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        {/* Language switcher at top */}
        <div className={styles.sidebarLangSection}>
          <button
            type="button"
            className={styles.sidebarLangToggle}
            onClick={() => setLangOpen((o) => !o)}
          >
            <MdLanguage size={20} />
            <span>{LOCALE_FLAGS[currentLocale]}</span>
            <MdChevronRight
              size={18}
              className={`${styles.sidebarLangChevron} ${langOpen ? styles.sidebarLangChevronOpen : ""}`}
            />
          </button>

          {langOpen && (
            <div className={styles.sidebarLangDropdown}>
              {locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  className={`${styles.sidebarLangOption} ${loc === currentLocale ? styles.sidebarLangOptionActive : ""}`}
                  onClick={() => handleLocaleChange(loc)}
                >
                  <span className={styles.sidebarLangFlag}>{LOCALE_FLAGS[loc]}</span>
                  <span className={styles.sidebarLangLabel}>{LOCALE_LABELS[loc]}</span>
                  {loc === currentLocale && <MdCheck size={18} className={styles.sidebarLangCheck} />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className={styles.sidebarProfile}>
          <span className={styles.sidebarProfileLabel}>{t("sidebar.myProfile")}</span>
          <button type="button" className={styles.sidebarProfileRow}>
            <span className={styles.sidebarProfileName}>{displayUserName(user)}</span>
            <MdChevronRight size={22} />
          </button>
        </div>

        {/* Divider */}
        <div className={styles.sidebarDivider} />

        {/* Menu items */}
        <nav className={styles.sidebarMenu}>
          {menuItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={styles.sidebarMenuItem}
              onClick={closeSidebar}
            >
              <span className={styles.sidebarMenuIcon}>{item.icon}</span>
              <span className={styles.sidebarMenuLabel}>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className={styles.sidebarLogoutWrap}>
          <div className={styles.sidebarDivider} />
          <button
            type="button"
            className={styles.sidebarLogout}
            onClick={() => {
              closeSidebar();
              clearTokens();
              dispatch(clearUser());
              router.push("/auth");
            }}
          >
            <MdLogout size={22} />
            <span>{t("sidebar.logout")}</span>
          </button>
        </div>

        {/* Close button */}
        <button
          type="button"
          className={styles.sidebarClose}
          onClick={closeSidebar}
          aria-label={t("sidebar.closeMenu")}
        >
          <MdClose size={24} />
        </button>
      </aside>

      <main className={styles.content}>{children}</main>

      {!isRentalFlow && (
        <nav className={styles.bottomNav}>
          <Link
            href="/client/map"
            className={`${styles.navItem} ${isMapActive ? styles.navItemActive : ""}`}
            aria-current={isMapActive ? "page" : undefined}
          >
            <MdMap size={24} aria-hidden />
            <span>{t("nav.map")}</span>
          </Link>
          <Link
            href="/client/list"
            className={`${styles.navItem} ${isListActive ? styles.navItemActive : ""}`}
            aria-current={isListActive ? "page" : undefined}
          >
            <MdList size={24} aria-hidden />
            <span>{t("nav.list")}</span>
          </Link>
          <Link
            href="/client/top-up"
            className={`${styles.navItem} ${isTopUpActive ? styles.navItemActive : ""}`}
            aria-current={isTopUpActive ? "page" : undefined}
          >
            <span className={styles.balanceNavIcon}>
              <MdAdd size={20} aria-hidden />
            </span>
            <span>{t("nav.balance")}</span>
          </Link>
          <Link
            href="/client/notifications"
            className={`${styles.navItem} ${isNotificationsActive ? styles.navItemActive : ""}`}
            aria-current={isNotificationsActive ? "page" : undefined}
          >
            <span className={styles.navIconWrap}>
              <MdNotifications size={24} aria-hidden />
              {notificationCount > 0 && (
                <span className={styles.badge}>
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </span>
            <span>{t("nav.notifications")}</span>
          </Link>
          <Link
            href="/client/profile"
            className={`${styles.navItem} ${styles.navItemProfile} ${isProfileActive ? styles.navItemActive : ""}`}
            aria-current={isProfileActive ? "page" : undefined}
            aria-label={t("nav.profile")}
          >
            {user?.selfieUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={user.selfieUrl}
                alt=""
                className={styles.profileAvatar}
              />
            ) : (
              <span className={styles.profileAvatarFallback}>
                {userInitial || <MdPerson size={18} aria-hidden />}
              </span>
            )}
            <span className={styles.profileName}>{t("nav.profile")}</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
