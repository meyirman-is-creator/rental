"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  ContractType,
  InspectionState,
} from "@/entities/mechanic/inspection/v2";
import { useSignContract } from "@/features/mechanic/inspection/sign/hooks/use-sign-contract";
import { ContractViewer } from "@/features/mechanic/inspection/sign/ui/contract-viewer";
import { StepFooter } from "@/widgets/mechanic/inspection/step-footer/ui/step-footer";
import styles from "./contract-step.module.scss";

export interface ContractStepProps {
  state: InspectionState;
  contractType: ContractType;
  title: string;
  description: string;
}

// Шаг подписания договора: превью-карточка + кнопка «Открыть договор».
// Сам HTML договора и подписание — внутри модала ContractViewer.
export function ContractStep(props: ContractStepProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.viewer");
  const [open, setOpen] = useState(false);
  const { sign, pending, error } = useSignContract(props.state.rental_id);

  const handleSubmit = async () => {
    const fresh = await sign(props.contractType);
    if (fresh) setOpen(false);
    // Дальше степпер сам уедет вперёд по новому next_step.
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.body}>
        <div className={styles.docCard}>
          <div className={styles.icon}>
            <FileText size={28} aria-hidden />
          </div>
          <h2 className={styles.title}>{props.title}</h2>
          <p className={styles.desc}>{props.description}</p>
        </div>
      </div>

      <StepFooter
        primaryLabel={t("open")}
        onPrimary={() => setOpen(true)}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />

      <ContractViewer
        open={open}
        rentalId={props.state.rental_id}
        contractType={props.contractType}
        title={props.title}
        submitting={pending}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
