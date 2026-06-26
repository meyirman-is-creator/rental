export type ReferrerRewardMode = "fixed" | "percent";

export interface ReferralShare {
  url: string;
  text: string;
}

export interface ReferralRules {
  welcomeBonusAmount: number;
  welcomeBonusTtlDays: number;
  referrerRewardMode: ReferrerRewardMode;
  referrerRewardAmount: number;
  referrerRewardPercent: number;
  referrerRewardMax: number;
  referrerRewardPerRental: boolean;
  maxRewardedRentalsPerReferee: number;
}

export interface ReferralStats {
  totalReferred: number;
  activeReferred: number;
  rewardedRentalsCount: number;
  totalReferrerBonusAmount: number;
}

export interface ReferralMe {
  code: string;
  isReferred: boolean;
  canRedeem: boolean;
  referrerName: string | null;
  share: ReferralShare;
  rules: ReferralRules;
  stats: ReferralStats;
}
