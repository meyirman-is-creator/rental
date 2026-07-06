"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ManualCommand } from "@/entities/mechanic/inspection/flow";
import { useSendCommand } from "@/features/mechanic/inspection/flow/command/hooks/use-send-command";
import { useTrackMechanicCommand } from "@/widgets/mechanic/inspection/shared/command-overlay";
import styles from "./retry-button.module.scss";

export function RetryButton(props: {
  rentalId: string;
  command: ManualCommand;
}) {
  const t = useTranslations("mechanicInspectionFlow.retry");
  const { send, pending, error } = useSendCommand(props.rentalId);
  useTrackMechanicCommand(pending, error);
  const busy = pending === props.command;

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.btn}
        onClick={() => void send(props.command)}
        disabled={busy}
      >
        <RefreshCw size={14} aria-hidden />
        {busy ? t("sending") : t(props.command)}
      </button>
      {error ? <span className={styles.err}>{error}</span> : null}
    </div>
  );
}
