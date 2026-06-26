export type ReferralStatus = "joined" | "active";

export interface ReferralListItem {
  refereeName: string;
  refereePhoneMasked: string | null;
  boundAt: string;
  rewardedRentalsCount: number;
  bonusEarned: number;
  status: ReferralStatus;
}

export interface ReferralListPage {
  items: ReferralListItem[];
  total: number;
  limit: number;
  offset: number;
}
