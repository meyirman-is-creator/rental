"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { ContractType } from "@/entities/client/rent/flow";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { useSignRentContract } from "@/features/client/rent/flow/sign/use-sign-contract";
import { ContractViewer } from "@/features/client/rent/shared/contract-viewer";
import type {
  ContractCarData,
  ContractRenterData,
} from "@/shared/contracts";
import { StepFooter } from "@/widgets/client/rent/flow";
import type { StepProps } from "../../model/step-registry";
import styles from "./contract-step.module.scss";

interface Props extends StepProps {
  contractType: ContractType;
}

export function ContractStep({
  contractType,
  onContinue,
  rentalId,
  progress,
}: Props) {
  const t = useTranslations("clientRentFlow");
  const { run, pending, error } = useSignRentContract(rentalId);
  const { data: overview } = useRentOverviewData(rentalId);
  const user = useAppSelector(selectUser);
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const onSign = async () => {
    if (!agreed) return;
    await run(contractType);
    onContinue();
  };

  const title = t(`contract.${contractType}.title`);

  const car: ContractCarData | null = overview?.car
    ? {
        id: overview.car.id,
        name: overview.car.name,
        plateNumber: overview.car.plate_number,
        year: overview.car.year,
        bodyType: overview.car.body_type,
        vin: overview.car.vin,
        color: overview.car.color,
        insurancePolicyNumber: overview.car.insurance_policy_number,
      }
    : null;

  const renter: ContractRenterData | null = user
    ? {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName,
        phoneNumber: user.phone,
        digitalSignature: user.digitalSignature,
      }
    : null;

  return (
    <div className={styles.wrap} data-scroll-container>
      <div className={styles.body}>
        <div className={styles.docCard}>
          <div className={styles.icon}>
            <FileText size={28} aria-hidden />
          </div>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.desc}>{t(`contract.${contractType}.desc`)}</p>
        </div>

        <button
          type="button"
          className={styles.openBtn}
          onClick={() => setOpen(true)}
        >
          <FileText size={18} aria-hidden />
          <span>{t("contract.open")}</span>
        </button>

        <label className={styles.check}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span>{t("contract.agree")}</span>
        </label>
      </div>

      <StepFooter
        primaryLabel={pending ? t("contract.signing") : t("contract.sign")}
        onPrimary={onSign}
        primaryDisabled={!agreed}
        primaryLoading={pending}
        progress={progress ?? undefined}
        hint={error ? <span className={styles.err}>{error}</span> : null}
      />

      <ContractViewer
        open={open}
        contractType={contractType}
        title={title}
        onClose={() => setOpen(false)}
        car={car}
        renter={renter}
        rentalId={rentalId}
        i18nNamespace="clientRentFlow.contract.viewer"
      />
    </div>
  );
}
