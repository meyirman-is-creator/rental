"use client";

import { useTranslations } from "next-intl";
import { useAuthWelcome } from "@/features/auth/welcome";
import { WelcomeHero, WelcomeLangSwitcher } from "@/widgets/auth/welcome";
import styles from "./auth-welcome-page.module.scss";

export function AuthWelcomePage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const p = useAuthWelcome();

  return (
    <div className={styles.container}>
      <WelcomeHero
        headline={t("headline")}
        subheadline={t("subheadline")}
        registerLabel={t("register")}
        loginLabel={t("login")}
      >
        <WelcomeLangSwitcher
          currentLocale={p.currentLocale}
          langOpen={p.langOpen}
          onToggle={p.toggleLang}
          onClose={p.closeLang}
          onLocaleChange={p.handleLocaleChange}
          languageAriaLabel={tCommon("sidebar.language")}
        />
      </WelcomeHero>
    </div>
  );
}
