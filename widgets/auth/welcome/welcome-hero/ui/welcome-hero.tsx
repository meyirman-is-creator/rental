"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./welcome-hero.module.scss";

interface WelcomeHeroProps {
  children?: ReactNode;
  headline: string;
  subheadline: string;
  registerLabel: string;
  loginLabel: string;
}

export function WelcomeHero({
  children,
  headline,
  subheadline,
  registerLabel,
  loginLabel,
}: WelcomeHeroProps) {
  return (
    <>
      <div className={styles.backgroundWrap}>
        <Image
          className={styles.backgroundImage}
          src="/main-image.png"
          alt=""
          fill
          priority
          sizes="100vw"
        />
      </div>

      {children}

      <div className={styles.content}>
        <h1 className={styles.headline}>{headline}</h1>
        <p className={styles.subheadline}>{subheadline}</p>
        <div className={styles.buttons}>
          <Link
            href="/auth/registration"
            className={`${styles.button} ${styles.register}`}
          >
            {registerLabel}
          </Link>
          <Link href="/auth/login" className={`${styles.button} ${styles.login}`}>
            {loginLabel}
          </Link>
        </div>
      </div>
    </>
  );
}
