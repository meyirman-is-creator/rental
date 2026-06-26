import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type {
  ReferralListItem,
  ReferralListPage,
  ReferralStatus,
} from "../model/types";

interface RawItem {
  referee_name: string;
  referee_phone_masked: string | null;
  bound_at: string;
  rewarded_rentals_count: number;
  bonus_earned: number;
  status: string;
}

interface RawListResponse {
  items: RawItem[];
  total: number;
  limit: number;
  offset: number;
}

function mapStatus(raw: string): ReferralStatus {
  return raw === "active" ? "active" : "joined";
}

function mapItem(raw: RawItem): ReferralListItem {
  return {
    refereeName: raw.referee_name ?? "",
    refereePhoneMasked: raw.referee_phone_masked ?? null,
    boundAt: raw.bound_at,
    rewardedRentalsCount: Math.max(0, raw.rewarded_rentals_count | 0),
    bonusEarned: Math.max(0, raw.bonus_earned | 0),
    status: mapStatus(raw.status),
  };
}

export interface FetchReferralsParams {
  limit?: number;
  offset?: number;
}

export async function fetchReferrals(
  params: FetchReferralsParams = {},
): Promise<ReferralListPage> {
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);
  const offset = Math.max(params.offset ?? 0, 0);
  const qs = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  }).toString();
  const url = `${getRestApiOrigin()}/referral/referrals?${qs}`;
  const raw = await authGetJson<RawListResponse>(url);
  return {
    items: (raw.items ?? []).map(mapItem),
    total: Math.max(0, raw.total | 0),
    limit: Math.max(1, raw.limit | 0) || limit,
    offset: Math.max(0, raw.offset | 0),
  };
}
