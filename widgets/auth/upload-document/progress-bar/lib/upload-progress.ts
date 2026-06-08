export type UploadRoute =
  | "citizenship"
  | "personalInfo"
  | "modeSelect"
  | "photos"
  | "review";

export type UploadMode = "electronic" | "photo" | null;

export interface UploadProgressInput {
  route: UploadRoute;
  isCitizen: boolean;
  /** Только для KZ. Если ещё не выбран — `null`. */
  mode: UploadMode;
  /** 0-based индекс внутри `photos`. Игнорируется для других маршрутов. */
  photoStep?: number;
}

export interface UploadProgress {
  /** 1-based текущий шаг. */
  current: number;
  /** Общее число шагов в ветке. */
  total: number;
  /** 0..100. */
  percent: number;
}

/**
 * Прогресс-бар показывается, начиная с `/informations`. Этап «гражданство»
 * (`/auth/upload-document`) намеренно не отображается, поэтому его в общую
 * длину не включаем.
 *
 * Маппинг (citizen, mode) → общее число шагов:
 *   • foreigner       → 4  (перс. данные, селфи, паспорт, ВУ)
 *   • KZ electronic   → 5  (перс. данные, режим, селфи, УЛ PDF, ВУ PDF)
 *   • KZ photo        → 6  (перс. данные, режим, селфи, УЛ лицо, УЛ оборот, ВУ)
 *   • KZ режим ещё не выбран → 6 (худший случай, чтобы избежать «скачка»
 *     прогресс-бара назад при выборе photo)
 */
function getTotal(isCitizen: boolean, mode: UploadMode): number {
  if (!isCitizen) return 4;
  if (mode === "electronic") return 5;
  return 6;
}

export function getUploadProgress(input: UploadProgressInput): UploadProgress {
  const { route, isCitizen, mode, photoStep = 0 } = input;
  const total = getTotal(isCitizen, mode);

  let current: number;
  switch (route) {
    case "citizenship":
      // Бар не показывается на этой странице, но на всякий случай возвращаем 0,
      // чтобы fill оставался пустым.
      current = 0;
      break;
    case "personalInfo":
      current = 1;
      break;
    case "modeSelect":
      // Только для KZ: предложение выбрать режим — это 2-й шаг.
      current = 2;
      break;
    case "photos": {
      // Foreigners — photos идут сразу после informations:
      //   step 0 → globalStep 2, step 1 → 3, step 2 → 4
      // KZ — photos после mode-select:
      //   step 0 → globalStep 3, step 1 → 4, …
      const base = isCitizen ? 3 : 2;
      current = base + photoStep;
      break;
    }
    case "review":
    default:
      current = total;
      break;
  }

  current = Math.max(0, Math.min(current, total));
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;
  return { current, total, percent };
}
