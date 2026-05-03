"use client";

import React, { useCallback, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack, MdHelpOutline, MdPersonOutline } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  useGuarantorContracts,
  useIncomingRequests,
  useMyClients,
  type GuarantorContractType,
  type GuarantorPartyDto,
  type IncomingRequestDto,
} from "@/entities/client/guarantor";
import { HelpModal, ViewSignedDoc } from "@/features/client/guarantor/shared";
import {
  SignFlowModal,
  useRespondRequest,
} from "@/features/client/guarantor/my-clients";
import {
  EmptyState,
  GuarantorHero,
  PersonCard,
  SectionHeader,
} from "@/widgets/client/guarantor/shared";
import { IncomingCard } from "@/widgets/client/guarantor/my-clients";
import styles from "./my-clients-page.module.scss";

interface SigningTarget {
  guarantorRelationshipId: string;
  client: GuarantorPartyDto;
}

interface DocViewerTarget {
  contractType: GuarantorContractType;
}

export function MyClientsPage() {
  const router = useRouter();
  const t = useTranslations("clientGuarantor.myClients");
  const { setHeader } = useClientAppHeader();

  const incoming = useIncomingRequests();
  const clients = useMyClients();
  const respond = useRespondRequest();
  const { contracts, loading: contractsLoading } = useGuarantorContracts();

  const [helpOpen, setHelpOpen] = useState(false);
  const [signing, setSigning] = useState<SigningTarget | null>(null);
  const [viewing, setViewing] = useState<DocViewerTarget | null>(null);

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <MdArrowBack size={22} aria-hidden />
        </button>
      ),
      right: (
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setHelpOpen(true)}
          aria-label={t("help")}
        >
          <MdHelpOutline size={22} aria-hidden />
        </button>
      ),
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  const handleAccept = useCallback(
    async (request: IncomingRequestDto) => {
      const result = await respond.accept(request.id);
      if (!result) return;
      setSigning({
        guarantorRelationshipId: result.id,
        client: request.requestor,
      });
      incoming.refetch();
    },
    [respond, incoming],
  );

  const handleDecline = useCallback(
    async (request: IncomingRequestDto) => {
      const ok = await respond.reject(request.id);
      if (ok) incoming.refetch();
    },
    [respond, incoming],
  );

  const handleSignCompleted = useCallback(() => {
    setSigning(null);
    clients.refetch();
  }, [clients]);

  const heroPrimary = t("hero.primary", { count: clients.total });
  const heroSecondary =
    incoming.total > 0
      ? t("hero.secondaryWithIncoming", { count: incoming.total })
      : t("hero.secondaryEmpty");

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <section className={styles.heroSection}>
          <GuarantorHero
            eyebrow={t("hero.eyebrow")}
            primary={heroPrimary}
            secondary={heroSecondary}
          />
        </section>

        {incoming.total > 0 && (
          <section className={styles.section}>
            <SectionHeader
              eyebrow={t("incoming.title")}
              hint={t("incoming.hint")}
              count={incoming.total}
            />
            <div className={styles.cardList}>
              {incoming.items.map((req) => (
                <IncomingCard
                  key={req.id}
                  request={req}
                  pendingKind={
                    respond.pendingId === req.id ? respond.pendingKind : null
                  }
                  onAccept={() => handleAccept(req)}
                  onDecline={() => handleDecline(req)}
                />
              ))}
            </div>
            {respond.error && (
              <p className={styles.error} role="alert">
                {respond.error}
              </p>
            )}
          </section>
        )}

        <section className={styles.section}>
          <SectionHeader
            eyebrow={t("clients.title")}
            hint={t("clients.hint")}
            count={clients.total}
          />
          {clients.loading && clients.items.length === 0 ? (
            <div className={styles.skeletonList}>
              <div className={styles.skeletonCard} />
              <div className={styles.skeletonCard} />
            </div>
          ) : clients.error ? (
            <ErrorState message={clients.error} onRetry={clients.refetch} />
          ) : clients.items.length === 0 ? (
            <EmptyState
              icon={<MdPersonOutline size={24} />}
              title={t("clients.empty.title")}
              hint={t("clients.empty.hint")}
            />
          ) : (
            <div className={styles.cardList}>
              {clients.items.map((c) => (
                <PersonCard
                  key={c.id}
                  person={c.client}
                  contract={c.contract}
                  createdAt={c.created_at}
                  inactive={!c.is_active}
                  onOpenDoc={(contractType) => setViewing({ contractType })}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

      {signing && (
        <SignFlowModal
          guarantorRelationshipId={signing.guarantorRelationshipId}
          client={signing.client}
          contracts={contracts}
          contractsLoading={contractsLoading}
          onClose={() => setSigning(null)}
          onCompleted={handleSignCompleted}
        />
      )}

      {viewing && (
        <ViewSignedDoc
          contractType={viewing.contractType}
          contracts={contracts}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

function ErrorState({ message, onRetry }: ErrorStateProps) {
  const t = useTranslations("clientGuarantor.errors");
  return (
    <div className={styles.errorBox}>
      <p>{message || t("genericTitle")}</p>
      <button type="button" className={styles.retryBtn} onClick={onRetry}>
        {t("retry")}
      </button>
    </div>
  );
}
