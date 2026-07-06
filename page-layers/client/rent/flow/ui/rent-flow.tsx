"use client";

import { ChevronLeft } from "lucide-react";
import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRentState } from "@/features/client/rent/flow/state/use-rent-state";
import { getPhaseSteps, stepHeaderKeys } from "@/entities/client/rent/flow";
import { ClientCommandStatusProvider } from "@/widgets/client/rent/shared/command-overlay";
import { DONE_COMPONENT, STEP_REGISTRY } from "../model/step-registry";
import { useStepperPosition } from "../model/use-stepper-position";
import styles from "./rent-flow.module.scss";

interface Props {
  rentalId: string;
}

// Главный экран Flow клиентского rent v2.
// Гарды редиректов:
//   COMPLETED → /client/trips
//   CANCELLED → /client/vehicles
//   IN_USE && next_step == null → /client/rent/[id]  (Drive)
//   иначе → рендерит STEP_REGISTRY[next_step]
export function RentFlow({ rentalId }: Props) {
  return (
    <ClientCommandStatusProvider>
      <RentFlowInner rentalId={rentalId} />
    </ClientCommandStatusProvider>
  );
}

// Provider на корне flow: overlay `command-overlay` рендерится над
// всем экраном, `useTrackClientCommand` в photo-шагах / complete /
// LockStatusBar шлёт туда pending / success / failed.
function RentFlowInner({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentFlow");
  const { state, error } = useRentState(rentalId);
  const { current, lockHere, clearOverride } = useStepperPosition(state);

  useEffect(() => {
    if (!state) return;
    if (state.status === "COMPLETED") {
      router.replace("/client/trips");
      return;
    }
    if (state.status === "CANCELLED") {
      router.replace("/client/vehicles");
      return;
    }
    if (state.status === "IN_USE" && state.next_step == null) {
      // Нажатие «Старт» вернуло IN_USE без next_step → клиент в езде.
      // НО: если мы залочены на settle_debt (пользователь только что
      // погасил долг и pull-to-refresh принёс state без next_step) —
      // оставляем его здесь, чтобы он мог нажать «Завершить аренду».
      if (current === "settle_debt") return;
      router.replace(`/client/rent/${rentalId}`);
    }
  }, [state, rentalId, router, current]);

  const isDone = state
    ? state.status === "COMPLETED" || state.status === "CANCELLED" || !current
    : false;

  const Step = current ? STEP_REGISTRY[current] : null;

  const progress = current
    ? (() => {
        // На after-фазе предпочитаем серверный `after_phase_steps` —
        // он уже учитывает 10-минутное окно (включает/исключает
        // settle_debt). До before-фазы и для owner серверного списка
        // нет → используем дефолтный `getPhaseSteps`.
        const isAfterPhase =
          current.startsWith("photos.after.") ||
          current === "guide.read" ||
          current === "contract.return" ||
          current === "complete" ||
          current === "settle_debt";
        const phaseSteps =
          isAfterPhase && state?.after_phase_steps?.length
            ? state.after_phase_steps
            : getPhaseSteps(current);
        return {
          steps: phaseSteps.map((s) => ({
            key: s,
            label: t(`phaseLabels.${s.replace(/\./g, "-")}`),
          })),
          currentIndex: Math.max(0, phaseSteps.indexOf(current)),
        };
      })()
    : null;

  const headerKeys = current ? stepHeaderKeys(current) : null;

  return (
    <div className={styles.screen}>
      <header className={styles.head}>
        <button
          type="button"
          className={styles.back}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ChevronLeft size={20} aria-hidden />
        </button>
        {headerKeys ? (
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>{t(headerKeys.title)}</h1>
            <p className={styles.desc}>{t(headerKeys.desc)}</p>
          </div>
        ) : null}
      </header>

      <main className={styles.main}>
        {!state ? (
          <div className={styles.loader}>
            {error ? (
              <>
                <p>{t("loadError")}</p>
                <p className={styles.err}>{error}</p>
              </>
            ) : (
              <p>{t("loading")}</p>
            )}
          </div>
        ) : isDone ? (
          <DONE_COMPONENT
            state={state}
            rentalId={rentalId}
            onContinue={() => undefined}
            progress={progress}
          />
        ) : Step ? (
          <Step
            state={state}
            rentalId={rentalId}
            onContinue={clearOverride}
            onUploadDone={lockHere}
            progress={progress}
          />
        ) : (
          <div className={styles.loader}>
            <p>{t("loadError")}</p>
            <p className={styles.err}>
              unknown next_step: {String(current ?? "null")}
            </p>
          </div>
        )}
      </main>

      {/* Прелоад pipeline-ассетов на корневом уровне flow: селфи-пример
          и фоны кузова/салона используются на before- и after-фазах
          одинаково. Next.js оптимизатор при монтировании скачивает и
          кэширует их — к моменту, когда фото-шаг открывается, растр
          уже в disk cache и рендерится мгновенно. Контейнер 1×1 px
          off-screen — не влияет на layout и a11y. Портировано 1:1 с
          `page-layers/mechanic/inspection/flow/ui/inspection-flow.tsx`. */}
      <div className={styles.preloadHidden} aria-hidden>
        <Image
          src="/pipeline/selfie_example.png"
          alt=""
          width={240}
          height={240}
          priority
        />
        <Image
          src="/pipeline/car_exterior.png"
          alt=""
          width={680}
          height={1000}
          priority
        />
        <Image
          src="/pipeline/car_interior.png"
          alt=""
          width={680}
          height={1000}
          priority
        />
      </div>
    </div>
  );
}
