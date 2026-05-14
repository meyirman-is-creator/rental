"use client";

import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, HelpCircle, UserRound } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { fetchMe, selectUser } from "@/entities/auth/session";
import {
  useGuarantorContracts,
  useIncomingRequests,
  useMyClients,
  type GuarantorContractStatusDto,
  type GuarantorContractType,
  type GuarantorPartyDto,
  type IncomingRequestDto,
  type MyClientDto,
} from "@/entities/client/guarantor";
import {
  HelpModal,
  ViewSignedDoc,
  type GuarantorContractInjectData,
} from "@/features/client/guarantor/shared";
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
import { MyClientsSkeleton } from "./my-clients-skeleton";
import styles from "./my-clients-page.module.scss";

interface SigningTarget {
  guarantorRelationshipId: string;
  client: GuarantorPartyDto;
  initialContract: GuarantorContractStatusDto;
}

interface DocViewerTarget {
  contractType: GuarantorContractType;
  injectData: GuarantorContractInjectData;
}

const NEW_REQUEST_CONTRACT: GuarantorContractStatusDto = {
  guarantor_contract_signed: false,
  main_contract_signed: false,
  fully_signed: false,
};

export function MyClientsPage() {
  const router = useRouter();
  const t = useTranslations("clientGuarantor.myClients");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const dispatch = useAppDispatch();

  const me = useAppSelector(selectUser);
  const incoming = useIncomingRequests();
  const clients = useMyClients();
  const respond = useRespondRequest();
  const { contracts, loading: contractsLoading } = useGuarantorContracts();

  const guarantorFullName =
    [me?.lastName, me?.firstName, me?.middleName]
      .filter(Boolean)
      .join(" ") ||
    me?.phone ||
    "";

  const buildInjectData = useCallback(
    (c: MyClientDto): GuarantorContractInjectData => {
      const clientFullName =
        c.client.full_name ||
        [c.client.last_name, c.client.first_name, c.client.middle_name]
          .filter(Boolean)
          .join(" ") ||
        c.client.phone;
      return {
        full_name: guarantorFullName,
        login: me?.phone ?? "",
        digital_signature: me?.digitalSignature ?? "",
        guarantor_id: me?.id ?? "",
        guarantor_phone: me?.phone ?? "",
        guarantor_iin: me?.iin ?? "",
        guarantor_email: me?.email ?? "",
        renter: clientFullName,
        client_id: c.client.id,
        client_phone: c.client.phone,
        client_iin: c.client.iin ?? "",
        client_email: "",
        guarantee_id: c.id,
      };
    },
    [me, guarantorFullName],
  );

  const [helpOpen, setHelpOpen] = useState(false);
  const [signing, setSigning] = useState<SigningTarget | null>(null);
  const [viewing, setViewing] = useState<DocViewerTarget | null>(null);

  // Подтягиваем актуального пользователя — нужна digital_signature
  // для отображения в карточке подписания.
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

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
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: (
        <>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setHelpOpen(true)}
            aria-label={t("help")}
          >
            <HelpCircle size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />
        </>
      ),
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const handleAccept = useCallback(
    async (request: IncomingRequestDto) => {
      const result = await respond.accept(request.id);
      if (!result) return;
      setSigning({
        guarantorRelationshipId: result.id,
        client: request.requestor,
        initialContract: NEW_REQUEST_CONTRACT,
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

  const handleStartSign = useCallback((c: MyClientDto) => {
    setSigning({
      guarantorRelationshipId: c.id,
      client: c.client,
      initialContract: c.contract,
    });
  }, []);

  const handleSignCompleted = useCallback(() => {
    setSigning(null);
    clients.refetch();
  }, [clients]);

  const heroPrimary = t("hero.primary", { count: clients.total });
  const heroSecondary =
    incoming.total > 0
      ? t("hero.secondaryWithIncoming", { count: incoming.total })
      : t("hero.secondaryEmpty");

  const showSkeleton = clients.loading && clients.items.length === 0;

  return (
    <div className={styles.page}>
      {showSkeleton ? (
        <MyClientsSkeleton busyLabel={t("loading")} />
      ) : (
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
          {clients.error ? (
            <ErrorState message={clients.error} onRetry={clients.refetch} />
          ) : clients.items.length === 0 ? (
            <EmptyState
              icon={<UserRound size={22} strokeWidth={1.6} />}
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
                  onOpenDoc={(contractType) =>
                    setViewing({
                      contractType,
                      injectData: buildInjectData(c),
                    })
                  }
                  onSign={() => handleStartSign(c)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
      )}

      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

      {signing && (
        <SignFlowModal
          guarantorRelationshipId={signing.guarantorRelationshipId}
          client={signing.client}
          initialContract={signing.initialContract}
          contracts={contracts}
          contractsLoading={contractsLoading}
          onClose={() => setSigning(null)}
          onCompleted={handleSignCompleted}
          onSigned={() => clients.refetch()}
        />
      )}

      {viewing && (
        <ViewSignedDoc
          contractType={viewing.contractType}
          contracts={contracts}
          injectData={viewing.injectData}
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
