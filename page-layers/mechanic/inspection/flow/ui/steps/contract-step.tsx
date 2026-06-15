"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import type {
  ContractType,
  InspectionState,
} from "@/entities/mechanic/inspection/flow";
import { useSignContract } from "@/features/mechanic/inspection/flow/sign/hooks/use-sign-contract";
import { ContractViewer } from "@/features/mechanic/inspection/flow/sign/ui/contract-viewer";
import {
  StepFooter,
  type StepFooterProgress,
} from "@/widgets/mechanic/inspection/flow/step-footer/ui/step-footer";
import styles from "./contract-step.module.scss";

export interface ContractStepProps {
  state: InspectionState;
  contractType: ContractType;
  title: string;
  description: string;
  progress: StepFooterProgress | null;
}

// Шаг подписания договора. Структура по макету:
//   1) карточка с иконкой/заголовком/описанием;
//   2) outline-кнопка «Открыть договор» — открывает read-only модал
//      с HTML договора (без чекбокса и кнопки подписи внутри);
//   3) чекбокс «Я ознакомился…» — обязателен для активации primary;
//   4) StepFooter с прогресс-шапкой и primary «Подписать и продолжить».
// Подпись отправляется именно по primary, чтобы у механика «оплачиваемое»
// действие было одно и в одном фокусе с галочкой согласия.
export function ContractStep(props: ContractStepProps) {
  const tViewer = useTranslations("mechanicInspectionFlow.contract.viewer");
  const tStep = useTranslations("mechanicInspectionFlow.contract.step");
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const { sign, pending, error } = useSignContract(props.state.rental_id);

  const handleSubmit = async () => {
    if (!agreed) return;
    await sign(props.contractType);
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

        <button
          type="button"
          className={styles.openBtn}
          onClick={() => setOpen(true)}
        >
          <FileText size={18} aria-hidden />
          <span>{tViewer("open")}</span>
        </button>

        <label className={styles.check}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span>{tStep("agree")}</span>
        </label>
      </div>

      <StepFooter
        primaryLabel={tStep("signAndContinue")}
        onPrimary={handleSubmit}
        primaryDisabled={!agreed}
        primaryLoading={pending}
        progress={props.progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />

      <ContractViewer
        open={open}
        contractType={props.contractType}
        title={props.title}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
