"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import type { RentalNextStep } from "@/entities/client/rent/flow";
import { AFTER_PHASE_STEPS } from "@/entities/client/rent/flow";
import { useRentState } from "@/features/client/rent/flow/state/use-rent-state";
import { useStartReturn } from "@/features/client/rent/drive/start-return/hooks/use-start-return";
import { useCancelReturn } from "@/features/client/rent/drive/start-return/hooks/use-cancel-return";
import { useRentTelemetry } from "@/features/client/rent/drive/telemetry/hooks/use-rent-telemetry";
import { useRentRoute } from "@/features/client/rent/drive/route/hooks/use-rent-route";
import { ExtendSheet } from "@/widgets/client/rent/drive/extend-sheet/ui/extend-sheet";
import { KeyRemoteCard } from "@/widgets/client/rent/drive/key-remote-card/ui/key-remote-card";
import { RouteSheet } from "@/widgets/client/rent/drive/route-sheet/ui/route-sheet";
import { RentTimerCard } from "@/widgets/client/rent/drive/rent-timer";
import { ProgressHeader } from "@/widgets/client/rent/shared/progress-header";
import { ClientCommandStatusProvider } from "@/widgets/client/rent/shared/command-overlay";
import { VehicleStateCard } from "@/widgets/client/rent/drive/vehicle-state";
import styles from "./rent-drive-page.module.scss";

interface Props {
  rentalId: string;
}

export function RentDrivePage({ rentalId }: Props) {
  return (
    <ClientCommandStatusProvider>
      <RentDrivePageInner rentalId={rentalId} />
    </ClientCommandStatusProvider>
  );
}

// Provider на корне Drive: KeyRemoteCard (open/close/give/take)
// и LockStatusBar / VehicleStateCard во время return-фазы дёргают
// команды через `useKeyRemoteState` / `useSendRentCommand`, а
// `useTrackClientCommand` внутри соответствующих виджетов отдаёт
// pending/success/failed этому провайдеру.
function RentDrivePageInner({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentDrive");
  const tShare = useTranslations("clientRentStorySticker");
  const { data } = useRentOverviewData(rentalId);
  // `/state` подтягиваем только после старта возврата (`return_started_at`
  // в overview). До этого вся drive-страница обходится одним /overview:
  // ключ/замки доступны как в обычной езде, прогресс-футер не нужен.
  const stateRentalId = data?.return_started_at != null ? rentalId : "";
  const { state } = useRentState(stateRentalId);
  const { run: startRet, pending: returning } = useStartReturn(rentalId);
  const { run: cancelRet, pending: cancelingReturn } = useCancelReturn(rentalId);
  const {
    data: telemetry,
    pending: telemetryPending,
    refresh: refreshTelemetry,
  } = useRentTelemetry(rentalId);
  const { data: route } = useRentRoute(rentalId);
  const [extendOpen, setExtendOpen] = useState(false);
  // Показ футера: по дефолту открыт, тапом по chevron-tab юзер может
  // свернуть, чтобы карта/маршрут занимали больше высоты. Состояние
  // локальное — при перезаходе на экран футер снова видимый.
  const [footerOpen, setFooterOpen] = useState<boolean>(true);

  if (!data) return null;

  const returnAlreadyStarted = data.return_started_at != null;

  const onReturn = async () => {
    // Если возврат уже стартанул — просто открываем /flow, не дёргаем
    // POST /return/start повторно (бэк всё равно отдаст ту же дату).
    if (!returnAlreadyStarted) {
      await startRet();
    }
    router.push(`/client/rent/${rentalId}/flow`);
  };

  // /complete со Drive больше не дёргаем: rating обязателен, форма
  // оценки живёт на CompleteStep во /flow. Кнопка ниже роутит туда.
  const onGoToReview = () => {
    router.push(`/client/rent/${rentalId}/flow`);
  };

  // «Возобновить аренду» — откат случайного «Завершить». Бэк снимает
  // return_started_at обратно в NULL. Confirm не показываем: гейт
  // canResume уже не даёт нажать после selfie/interior/guide, так что
  // случайное нажатие обратимо (можно снова тапнуть «Продолжить возврат»).
  const onResumeRent = async () => {
    if (cancelingReturn) return;
    try {
      await cancelRet();
    } catch {
      /* тост поднимается через useRentMutation → Redux */
    }
  };

  const { car, is_owner, started_at, tariff } = data;
  const canExtend = !is_owner && tariff.type === "days";
  const pricePerMinute = car.prices?.per_minute ?? 0;

  const nextStep: RentalNextStep | null = state?.next_step ?? null;
  const checklist = state?.checklist;
  const signedReturnAct = checklist?.contract_return.ok ?? false;
  const guideRead = checklist?.guide_read.ok ?? false;
  const selfieDone = checklist?.after_selfie?.ok ?? false;
  const interiorHasPhoto = (checklist?.after_interior.have ?? 0) > 0;

  // Серверный список after-фазы уже учитывает 10-минутное окно
  // (включает/исключает `settle_debt`) и роль owner (без selfie).
  // До прихода state используем дефолт; owner всегда без selfie.
  const phaseSteps: RentalNextStep[] = state?.after_phase_steps?.length
    ? state.after_phase_steps
    : is_owner
      ? AFTER_PHASE_STEPS.filter((s) => s !== "photos.after.selfie")
      : AFTER_PHASE_STEPS;

  const labelForStep = (s: RentalNextStep): string => {
    switch (s) {
      case "photos.after.selfie":
        return t("progress.selfie");
      case "photos.after.interior": {
        const e = checklist?.after_interior;
        return t("progress.interior", { have: e?.have ?? 0, need: e?.need ?? 4 });
      }
      case "guide.read":
        return t("progress.guide");
      case "photos.after.exterior": {
        const e = checklist?.after_exterior;
        return t("progress.exterior", { have: e?.have ?? 0, need: e?.need ?? 6 });
      }
      case "contract.return":
        return t("progress.contractReturn");
      case "complete":
        return t("progress.complete");
      case "settle_debt":
        return t("progress.settleDebt");
      default:
        return s;
    }
  };

  const afterSteps = phaseSteps.map((s) => ({ key: s, label: labelForStep(s) }));

  // currentIndex: предпочитаем `next_step` (источник истины бэка), но
  // если он null/не в фазовом списке — считаем по чек-листу первый
  // незакрытый шаг (бывает: вся after-фаза закрыта, статус ещё IN_USE,
  // next_step=null — индекс должен указывать в конец, а не на 1/N).
  const stepCompleted = (s: RentalNextStep): boolean => {
    if (!checklist) return false;
    switch (s) {
      case "photos.after.selfie":
        return checklist.after_selfie?.ok ?? false;
      case "photos.after.interior":
        return checklist.after_interior.ok;
      case "guide.read":
        return checklist.guide_read.ok;
      case "photos.after.exterior":
        return checklist.after_exterior.ok;
      case "contract.return":
        return checklist.contract_return.ok;
      case "complete":
      case "settle_debt":
        return false;
      default:
        return false;
    }
  };
  const idxFromNext = nextStep ? phaseSteps.indexOf(nextStep) : -1;
  const idxFromChecklist = phaseSteps.findIndex((s) => !stepCompleted(s));
  const currentIndex =
    idxFromNext >= 0
      ? idxFromNext
      : idxFromChecklist >= 0
        ? idxFromChecklist
        : phaseSteps.length - 1;

  // Аренда готова к завершению прямо с Drive: бэк подтвердил `can_complete`,
  // вся after-фаза пройдена, активного `next_step` нет (или это `complete`).
  // Owner мы пускаем по тем же условиям — у него check-лист после фото
  // салона/кузова и подписи 7_2 тоже даёт ok-true.
  const afterPhaseDone =
    returnAlreadyStarted &&
    signedReturnAct &&
    guideRead &&
    (checklist?.after_interior.ok ?? false) &&
    (checklist?.after_exterior.ok ?? false) &&
    (is_owner || (checklist?.after_selfie?.ok ?? false));
  const canFinishHere =
    afterPhaseDone &&
    (state?.money.can_complete ?? false) &&
    (nextStep === null || nextStep === "complete");

  // Лейбл primary-кнопки:
  //  - до старта возврата (return_started_at == null) — статичный
  //    «Завершить аренду» (один CTA, ведёт в /flow через onReturn).
  //  - после старта — подпись текущего шага из `labelForStep`.
  //  - когда всё закрыто и можно финализировать — «Оставьте отзыв и
  //    завершите аренду»: кнопка роутит во /flow, где CompleteStep
  //    собирает rating/comment и дёргает POST /api/v2/rent/{id}/complete.
  const primaryLabel = canFinishHere
    ? t("progress.reviewAndComplete")
    : !returnAlreadyStarted
      ? t("progress.complete")
      : nextStep
        ? labelForStep(nextStep)
        : t("progress.reviewAndComplete");
  const primaryDisabled = canFinishHere ? false : returning;
  const primaryClick = canFinishHere ? onGoToReview : onReturn;

  // Условие показа «Возобновить аренду»: возврат стартовал, но клиент
  // ещё не сделал ни одного шага, откатить который бэк уже не сможет:
  //   рентер: after-selfie ok=false;
  //   owner:  первое after-interior фото ещё не загружено;
  //   обе роли: guide не прочитан (после ack замки уже запечатаны).
  // Условия зеркалят серверный гейт cancel_return().
  const canResume =
    returnAlreadyStarted &&
    !guideRead &&
    (is_owner ? !interiorHasPhoto : !selfieDone);

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <KeyRemoteCard
          rentalId={rentalId}
          carName={car.name}
          carPhoto={car.photos[0] ?? null}
          telemetry={telemetry}
          isOwner={is_owner}
          selfieDone={selfieDone}
          interiorHasPhoto={interiorHasPhoto}
          guideRead={guideRead}
          returnStarted={returnAlreadyStarted}
        />

        {/* Realtime-состояние машины: рендерим ВСЕГДА — клиент видит
            актуальные замки/окна/капот с момента входа на Drive,
            зеркально механическому /mechanic/inspection/{id}. До
            старта возврата — compact-режим (только шапка + status-pill
            + «Обновить»); во время возврата — полная лента чек-листа. */}
        <VehicleStateCard
          data={telemetry}
          pending={telemetryPending}
          onRefresh={() => void refreshTelemetry()}
          compact={!returnAlreadyStarted}
        />

        {/* Во время возврата таймер в `.main` — отсчитывает остаток,
            переключаясь в овертайм-накопление за лимитом. До возврата
            он переезжает вниз, в слот ProgressHeader. */}
        {returnAlreadyStarted ? (
          <>
            <RentTimerCard
              startedAt={started_at}
              tariffType={tariff.type}
              duration={tariff.duration}
              pricePerMinute={pricePerMinute}
              canExtend={canExtend}
              onExtend={() => setExtendOpen(true)}
            />
            <Link
              href={`/client/rent/${rentalId}/drive/story-sticker`}
              className={styles.shareTrip}
            >
              <Share2 size={16} strokeWidth={2} aria-hidden />
              <span>{tShare("drivePanel.cta")}</span>
            </Link>
          </>
        ) : null}

        <RouteSheet
          route={route}
          rentalId={rentalId}
          startedAt={started_at}
          signedReturnAct={signedReturnAct}
        />
      </main>

      <footer
        className={`${styles.footer} ${footerOpen ? "" : styles.footerHidden}`}
      >
        {/* Ручка сверху — chevron-tab. Всегда видима, тапом переключает
            видимость футера. Когда footer свёрнут (footerHidden) — только
            эта ручка и торчит над карточкой навбара. */}
        <button
          type="button"
          className={styles.footerTab}
          onClick={() => setFooterOpen((v) => !v)}
          aria-label={
            footerOpen ? t("footer.hide") : t("footer.show")
          }
          aria-expanded={footerOpen}
        >
          {footerOpen ? (
            <ChevronDown size={16} strokeWidth={2.4} aria-hidden />
          ) : (
            <ChevronUp size={16} strokeWidth={2.4} aria-hidden />
          )}
        </button>

        <div className={styles.footerInner}>
          {returnAlreadyStarted ? (
            <ProgressHeader steps={afterSteps} currentIndex={currentIndex} compact />
          ) : (
            <RentTimerCard
              startedAt={started_at}
              tariffType={tariff.type}
              duration={tariff.duration}
              pricePerMinute={pricePerMinute}
              canExtend={canExtend}
              onExtend={() => setExtendOpen(true)}
            />
          )}
          {canResume ? (
            <button
              type="button"
              className={styles.resumeBtn}
              onClick={onResumeRent}
              disabled={cancelingReturn}
            >
              {cancelingReturn
                ? t("resume.pending")
                : t("resume.cta")}
            </button>
          ) : null}
          <button
            type="button"
            className={styles.primary}
            onClick={primaryClick}
            disabled={primaryDisabled}
          >
            {primaryLabel}
          </button>
        </div>
      </footer>

      <ExtendSheet
        rentalId={rentalId}
        open={extendOpen}
        onClose={() => setExtendOpen(false)}
      />
    </div>
  );
}
