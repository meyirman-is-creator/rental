import type { NextStep } from "@/entities/mechanic/inspection/flow";
import { STEP_ORDER } from "@/entities/mechanic/inspection/flow";

const IDX_AFTER_SELFIE = STEP_ORDER.indexOf("photos.after.selfie");
const IDX_GUIDE = STEP_ORDER.indexOf("guide.read");

// Прогрессивные блокировки пульта по next_step:
//  - после after-селфи бэк сам отправил take_key → ключ забран,
//    кнопку «Показать/Скрыть ключ» больше не даём дёрнуть;
//  - после ack гайда «Завершение аренды» ушёл close_locks → замки
//    заперты до /complete, открывать/закрывать руками нельзя.
// idx === -1 → null или незнакомый шаг (например, при ошибке загрузки
// state). Безопаснее ничего не блокировать, чем зря палить механику
// возможность пульта.
export function computeKeyGates(nextStep: NextStep | null): {
  toggleKeyDisabled: boolean;
  locksDisabled: boolean;
} {
  const idx = nextStep != null ? STEP_ORDER.indexOf(nextStep) : -1;
  return {
    toggleKeyDisabled: idx > IDX_AFTER_SELFIE,
    locksDisabled: idx > IDX_GUIDE,
  };
}
