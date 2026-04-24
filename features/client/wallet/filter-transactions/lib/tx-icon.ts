import type { IconType } from "react-icons";
import {
  MdAccountBalanceWallet,
  MdAdjust,
  MdAttachMoney,
  MdCardGiftcard,
  MdCreditCard,
  MdDirectionsCar,
  MdGavel,
  MdLocalShipping,
  MdReportProblem,
  MdRotateLeft,
  MdStarBorder,
} from "react-icons/md";

const ICONS: Record<string, IconType> = {
  deposit: MdCreditCard,
  refund: MdRotateLeft,
  promo_bonus: MdCardGiftcard,
  company_bonus: MdStarBorder,
  support_bonus_granted: MdStarBorder,
  support_bonus_applied: MdAdjust,
  referral_bonus: MdCardGiftcard,

  rent_open_fee: MdDirectionsCar,
  rent_waiting_fee: MdDirectionsCar,
  rent_minute_charge: MdDirectionsCar,
  rent_overtime_fee: MdDirectionsCar,
  rent_distance_fee: MdDirectionsCar,
  rent_base_charge: MdDirectionsCar,
  rent_fuel_fee: MdAttachMoney,
  rent_driver_fee: MdDirectionsCar,

  delivery_fee: MdLocalShipping,
  delivery_penalty: MdReportProblem,

  manual_adjustment: MdAdjust,
  admin_deduction: MdAdjust,
  damage_penalty: MdReportProblem,
  fine_penalty: MdGavel,
  sanction_penalty: MdGavel,

  owner_waiting_fee_share: MdAdjust,
  reservation_rebooking_fee: MdAccountBalanceWallet,
  reservation_cancellation_fee: MdAccountBalanceWallet,
};

export function getTxIcon(type: string): IconType {
  return ICONS[type] ?? MdAdjust;
}
