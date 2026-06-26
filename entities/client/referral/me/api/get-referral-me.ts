import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  ReferralMe,
  ReferralRules,
  ReferralStats,
  ReferrerRewardMode,
} from "../model/types";

interface RawShare {
  url: string;
  text: string;
}

interface RawRules {
  welcome_bonus_amount: number;
  welcome_bonus_ttl_days: number;
  referrer_reward_mode: string;
  referrer_reward_amount: number;
  referrer_reward_percent: number;
  referrer_reward_max: number;
  referrer_reward_per_rental: boolean;
  max_rewarded_rentals_per_referee: number;
}

interface RawStats {
  total_referred: number;
  active_referred: number;
  rewarded_rentals_count: number;
  total_referrer_bonus_amount: number;
}

interface RawReferralMe {
  code: string;
  is_referred: boolean;
  can_redeem: boolean;
  referrer_name: string | null;
  share: RawShare;
  rules: RawRules;
  stats: RawStats;
}

function mapMode(raw: string): ReferrerRewardMode {
  return raw === "percent" ? "percent" : "fixed";
}

function mapRules(raw: RawRules): ReferralRules {
  return {
    welcomeBonusAmount: Math.max(0, raw.welcome_bonus_amount | 0),
    welcomeBonusTtlDays: Math.max(0, raw.welcome_bonus_ttl_days | 0),
    referrerRewardMode: mapMode(raw.referrer_reward_mode),
    referrerRewardAmount: Math.max(0, raw.referrer_reward_amount | 0),
    referrerRewardPercent: Math.max(0, raw.referrer_reward_percent | 0),
    referrerRewardMax: Math.max(0, raw.referrer_reward_max | 0),
    referrerRewardPerRental: Boolean(raw.referrer_reward_per_rental),
    maxRewardedRentalsPerReferee: Math.max(
      0,
      raw.max_rewarded_rentals_per_referee | 0,
    ),
  };
}

function mapStats(raw: RawStats): ReferralStats {
  return {
    totalReferred: Math.max(0, raw.total_referred | 0),
    activeReferred: Math.max(0, raw.active_referred | 0),
    rewardedRentalsCount: Math.max(0, raw.rewarded_rentals_count | 0),
    totalReferrerBonusAmount: Math.max(0, raw.total_referrer_bonus_amount | 0),
  };
}

export async function fetchReferralMe(): Promise<ReferralMe> {
  const url = `${getRestApiOrigin()}/referral/me`;
  const raw = await authGetJson<RawReferralMe>(url);
  return {
    code: raw.code,
    isReferred: Boolean(raw.is_referred),
    canRedeem: Boolean(raw.can_redeem),
    referrerName: raw.referrer_name ?? null,
    share: { url: raw.share?.url ?? "", text: raw.share?.text ?? "" },
    rules: mapRules(raw.rules),
    stats: mapStats(raw.stats),
  };
}
