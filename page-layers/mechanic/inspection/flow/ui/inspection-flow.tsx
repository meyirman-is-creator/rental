"use client";

import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useInspectionState } from "@/features/mechanic/inspection/shared/state";
import { useInspectionOverviewData } from "@/entities/mechanic/inspection/overview";
import { ScrollDownHint } from "@/shared/ui/scroll-down-hint";
import { getPhaseSteps, stepHeaderKeys } from "@/entities/mechanic/inspection/flow";
import { useStepperPosition } from "@/features/mechanic/inspection/flow/stepper";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { ContractRenterData } from "@/shared/contracts";
import { MechanicCommandStatusProvider } from "@/widgets/mechanic/inspection/shared/command-overlay";
import { DONE_COMPONENT, STEP_REGISTRY } from "../model/step-registry";
import styles from "./inspection-flow.module.scss";

interface Props {
  rentalId: string;
}

// Главный экран осмотра. Один экран, степ-машина на state.next_step.
// Никаких отдельных роутов на шаг.
export function InspectionFlow({ rentalId }: Props) {
  return (
    <MechanicCommandStatusProvider>
      <InspectionFlowInner rentalId={rentalId} />
    </MechanicCommandStatusProvider>
  );
}

// Provider на корне flow: overlay `command-overlay` рендерится над
// всем экраном, `useTrackMechanicCommand` в шагах и виджетах шлёт
// туда состояния. Каждый шаг остаётся ответственен за сами вызовы
// команд — Provider только собирает pending/error/success в overlay.
function InspectionFlowInner({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionFlow");
  const { state, loading, error } = useInspectionState(rentalId);
  // Overview — нужен для панели «Мои фото» на фото-шагах. Бьётся в
  // фоне, не блокирует UI. `refetch` дёргаем после каждого PATCH /photos,
  // чтобы новая фотка появилась в панели сразу, без перезагрузки.
  const { data: overview, refetch: refetchOverview } =
    useInspectionOverviewData(rentalId);
  const { current, clearOverride, lockHere } = useStepperPosition(state);
  // Механик — «Арендатор» в шапке договоров осмотра: он и есть сторона,
  // подписывающая акты. Раньше сюда шёл `overview.lastRenter` (прошлый
  // клиент машины) и в контракт вместо механика подставлялось чужое ФИО.
  const currentUser = useAppSelector(selectUser);
  const signingRenter: ContractRenterData | null = currentUser
    ? {
        id: currentUser.id,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        middleName: currentUser.middleName,
        phoneNumber: currentUser.phone,
        digitalSignature: currentUser.digitalSignature,
      }
    : null;

  if (loading && !state) {
    return <div className={styles.loader}>{t("loading")}</div>;
  }
  if (error && !state) {
    return (
      <div className={styles.loader}>
        <p>{t("loadError")}</p>
        <p className={styles.err}>{error}</p>
      </div>
    );
  }
  if (!state) return null;

  const isDone =
    state.status === "COMPLETED" || state.status === "CANCELLED" || !current;

  const Step = current ? STEP_REGISTRY[current] : null;
  // Прогресс — вертикальный чек-лист всей фазы (before/after). Берём
  // массив шагов фазы из step-meta и резолвим лейблы через i18n;
  // currentIndex — позиция текущего шага в этом массиве. На done-стейте
  // прогресс не показываем — экран финальный.
  const progress = current
    ? (() => {
        const phaseSteps = getPhaseSteps(current);
        return {
          steps: phaseSteps.map((s) => ({
            key: s,
            label: t(`phaseLabels.${s.replace(/\./g, "-")}`),
          })),
          currentIndex: Math.max(0, phaseSteps.indexOf(current)),
        };
      })()
    : null;

  // «Далее» в фото-шагах: после успешного шага бэк уже отдал свежий
  // state с обновлённым next_step. Лок и наложение сбрасываем —
  // степпер уезжает вперёд.
  const handleContinue = () => clearOverride();
  // Колбэк, который сам фото-шаг дёргает после успешного PATCH /photos.
  // Без `lockHere` бэк может вернуть свежий `next_step` сразу (например,
  // после 6-го фото кузова), и UI улетит вперёд раньше, чем механик
  // успеет посмотреть превью. `refetchOverview` подтягивает свежий
  // массив `mechanic_photos_before/after` для панели «Мои фото».
  const handleUploadDone = () => {
    lockHere();
    refetchOverview();
  };

  // Заголовок страницы: title/desc текущего фото-шага рендерится рядом
  // с кнопкой «Назад». Раньше каждый шаг рисовал их в своём body, что
  // занимало вертикальное место и дублировалось через 3 файла. Теперь —
  // в одном месте, шаг получает чистое тело без header'а.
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
        {isDone ? (
          <DONE_COMPONENT state={state} />
        ) : Step ? (
          <Step
            state={state}
            onContinue={handleContinue}
            onUploadDone={handleUploadDone}
            progress={progress}
            photosBefore={overview?.mechanicPhotosBefore ?? []}
            photosAfter={overview?.mechanicPhotosAfter ?? []}
            car={overview?.car ?? null}
            renter={signingRenter}
            rentalId={state.rental_id}
          />
        ) : null}
      </main>

      {/* Подсказка «снизу есть ещё контент» — слева снизу, над StepFooter.
          Сама находит `.wrap` активного шага по `data-scroll-container`
          и подстраивает bottom-офсет по высоте `data-step-footer-root`. */}
      <ScrollDownHint ariaLabel={t("scrollDown")} />

      {/* Прелоад ассетов фото-шагов на КОРНЕВОМ уровне flow — независимо
          от того, на каком шаге юзер сейчас (contract-main, selfie,
          exterior, interior). Next.js оптимизатор при монтировании
          скачивает и кэширует оптимизированные варианты, поэтому к
          моменту, когда шаг открывается, изображения уже в disk cache
          и рендерятся мгновенно. Контейнер 1×1 px off-screen —
          не влияет на layout и a11y. */}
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
