"use client";

import React, {
  useCallback,
  useLayoutEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  HelpCircle,
  UserPlus,
  UserRound,
} from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  useGuarantorContracts,
  useMyGuarantors,
  useSentGuarantorRequests,
  type GuarantorContractType,
  type InviteGuarantorRequestDto,
  type MyGuarantorDto,
} from "@/entities/client/guarantor";
import {
  HelpModal,
  ViewSignedDoc,
  type GuarantorContractInjectData,
} from "@/features/client/guarantor/shared";
import {
  InviteGuarantorModal,
  inviteApiErrorToModalKey,
  useInviteGuarantor,
} from "@/features/client/guarantor/my-guarantors";
import {
  EmptyState,
  GuarantorHero,
  PersonCard,
  SectionHeader,
  PendingInviteCard,
} from "@/widgets/client/guarantor";
import { MyGuarantorsSkeleton } from "./my-guarantors-skeleton";
import styles from "./my-guarantors-page.module.scss";

interface DocViewerTarget {
  contractType: GuarantorContractType;
  injectData: GuarantorContractInjectData;
}

export function MyGuarantorsPage() {
  const router = useRouter();
  const t = useTranslations("clientGuarantor.myGuarantors");
  const tInviteModal = useTranslations("clientGuarantor.invite");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const me = useAppSelector(selectUser);

  const guarantors = useMyGuarantors();
  const sent = useSentGuarantorRequests();
  const { contracts } = useGuarantorContracts();
  const inviteState = useInviteGuarantor();

  const [helpOpen, setHelpOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [viewing, setViewing] = useState<DocViewerTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  const myFullName =
    [me?.lastName, me?.firstName, me?.middleName]
      .filter(Boolean)
      .join(" ") ||
    me?.phone ||
    "";

  const buildInjectData = (g: MyGuarantorDto): GuarantorContractInjectData => {
    const guarantorFullName =
      g.guarantor.full_name ||
      [g.guarantor.last_name, g.guarantor.first_name, g.guarantor.middle_name]
        .filter(Boolean)
        .join(" ") ||
      g.guarantor.phone;
    return {
      full_name: guarantorFullName,
      login: g.guarantor.phone,
      digital_signature: "",
      guarantor_id: g.guarantor.id,
      guarantor_phone: g.guarantor.phone,
      guarantor_iin: g.guarantor.iin ?? "",
      guarantor_email: "",
      renter: myFullName,
      client_id: me?.id ?? "",
      client_phone: me?.phone ?? "",
      client_iin: me?.iin ?? "",
      client_email: me?.email ?? "",
      guarantee_id: g.id,
    };
  };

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

  const pendingItems = sent.items.filter((i) => i.status === "pending");
  const acceptedCount = guarantors.total;
  const fullySigned = guarantors.items.filter(
    (g) => g.contract.fully_signed,
  ).length;

  const heroPrimary = t("hero.primary", { count: acceptedCount });
  const heroSecondary =
    pendingItems.length > 0
      ? t("hero.secondaryWithPending", { count: pendingItems.length })
      : acceptedCount === 0
      ? t("hero.secondaryEmpty")
      : t("hero.secondaryCount", {
          signed: fullySigned,
          total: acceptedCount,
        });

  const handleInvite = useCallback(
    async (payload: InviteGuarantorRequestDto) => {
      const result = await inviteState.invite(payload);
      if (!result) return;
      setInviteOpen(false);
      showToast(
        result.user_exists
          ? t("toast.invitedPush")
          : t("toast.invitedSms"),
      );
      sent.refetch();
      guarantors.refetch();
    },
    [inviteState, sent, guarantors, showToast, t],
  );

  const handleRemind = useCallback(
    async (id: string) => {
      const ok = await inviteState.remind(id);
      if (ok) showToast(t("toast.reminded"));
    },
    [inviteState, showToast, t],
  );

  const showSkeleton =
    (guarantors.loading && guarantors.items.length === 0) ||
    (sent.loading && sent.items.length === 0);

  return (
    <div className={styles.page}>
      {showSkeleton ? (
        <MyGuarantorsSkeleton busyLabel={t("loading")} />
      ) : (
        <div className={styles.scroll}>
          <section className={styles.heroSection}>
            <GuarantorHero
              eyebrow={t("hero.eyebrow")}
              primary={heroPrimary}
              secondary={heroSecondary}
            />
          </section>

          {pendingItems.length > 0 && (
            <section className={styles.section}>
              <SectionHeader
                eyebrow={t("pending.title")}
                hint={t("pending.hint")}
                count={pendingItems.length}
              />
              <div className={styles.cardList}>
                {pendingItems.map((req) => (
                  <PendingInviteCard
                    key={req.id}
                    request={req}
                    pendingKind={
                      inviteState.pendingId === req.id &&
                      inviteState.pendingKind === "remind"
                        ? "remind"
                        : null
                    }
                    onRemind={() => handleRemind(req.id)}
                  />
                ))}
              </div>
              {inviteState.error && (
                <p className={styles.error} role="alert">
                  {tInviteModal(
                    `errors.${inviteApiErrorToModalKey(inviteState.error)}`,
                  )}
                </p>
              )}
            </section>
          )}

          <section className={styles.section}>
            <SectionHeader
              eyebrow={t("list.title")}
              hint={t("list.hint")}
              count={guarantors.total}
            />
            {guarantors.error ? (
              <ErrorState
                message={guarantors.error}
                onRetry={guarantors.refetch}
              />
            ) : guarantors.items.length === 0 ? (
              <EmptyState
                icon={<UserRound size={22} strokeWidth={1.6} />}
                title={t("list.empty.title")}
                hint={t("list.empty.hint")}
              />
            ) : (
              <div className={styles.cardList}>
                {guarantors.items.map((g) => (
                  <PersonCard
                    key={g.id}
                    person={g.guarantor}
                    contract={g.contract}
                    createdAt={g.created_at}
                    onOpenDoc={(contractType) =>
                      setViewing({
                        contractType,
                        injectData: buildInjectData(g),
                      })
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <div className={styles.stickyCta}>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => setInviteOpen(true)}
          disabled={showSkeleton}
        >
          <UserPlus size={18} strokeWidth={1.8} aria-hidden />
          <span>{t("addCta")}</span>
        </button>
      </div>

      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

      {inviteOpen && (
        <InviteGuarantorModal
          busy={inviteState.inviting}
          error={inviteState.error}
          onClose={() => {
            setInviteOpen(false);
            inviteState.resetError();
          }}
          onSubmit={handleInvite}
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

      {toast && <div className={styles.toast}>{toast}</div>}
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
