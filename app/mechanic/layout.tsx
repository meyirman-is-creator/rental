"use client";

import { useState } from "react";
import {
  MechanicAppHeaderProvider,
  useMechanicAppHeader,
} from "@/shared/lib/mechanic-app-header";
import { useDeliverySubscription } from "@/entities/mechanic/delivery";
import { useMechanicCarsSubscription } from "@/entities/mechanic/car";
import { MechanicBottomNav } from "@/widgets/mechanic/navbar";
import { MechanicSupport } from "@/widgets/mechanic/support";
import styles from "./layout.module.scss";

function MechanicAppHeaderBar() {
  const { title, left, right } = useMechanicAppHeader();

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

  useDeliverySubscription();
  useMechanicCarsSubscription();

  return (
    <div className={styles.layout}>
      <MechanicAppHeaderBar />
      <main className={styles.content}>{children}</main>
      <MechanicBottomNav onSupportClick={() => setSupportOpen(true)} />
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
