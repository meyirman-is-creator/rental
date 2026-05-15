import { authGetJson } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import type { MechanicProfile } from "../model/types";

interface RawIdentity {
  id: string;
  first_name: string | null;
  last_name: string | null;
  middle_name: string | null;
  full_name: string | null;
  role: string;
}

interface RawContacts {
  phone_number: string | null;
  email: string | null;
  is_verified_email: boolean;
}

interface RawDocuments {
  iin: string | null;
  passport_number: string | null;
  birth_date: string | null;
  selfie_url: string | null;
  id_card_front_url: string | null;
  id_card_back_url: string | null;
  documents_verified: boolean;
}

interface RawWorkStats {
  completed_inspections_count: number;
  in_progress_inspections_count: number;
  completed_deliveries_count: number;
  last_inspection_end_at: string | null;
}

interface RawProfile {
  identity: RawIdentity;
  contacts: RawContacts;
  documents: RawDocuments;
  work_stats: RawWorkStats;
  created_at: string | null;
  rating: number | null;
  admin_comment: string | null;
}

function int(v: unknown, fallback = 0): number {
  if (v == null) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.floor(n));
}

function mapProfile(raw: RawProfile): MechanicProfile {
  return {
    identity: {
      id: raw.identity.id,
      firstName: raw.identity.first_name,
      lastName: raw.identity.last_name,
      middleName: raw.identity.middle_name,
      fullName: raw.identity.full_name,
      role: raw.identity.role,
    },
    contacts: {
      phoneNumber: raw.contacts.phone_number,
      email: raw.contacts.email,
      isVerifiedEmail: Boolean(raw.contacts.is_verified_email),
    },
    documents: {
      iin: raw.documents.iin,
      passportNumber: raw.documents.passport_number,
      birthDate: raw.documents.birth_date,
      selfieUrl: raw.documents.selfie_url,
      idCardFrontUrl: raw.documents.id_card_front_url,
      idCardBackUrl: raw.documents.id_card_back_url,
      documentsVerified: Boolean(raw.documents.documents_verified),
    },
    workStats: {
      completedInspectionsCount: int(raw.work_stats.completed_inspections_count),
      inProgressInspectionsCount: int(
        raw.work_stats.in_progress_inspections_count,
      ),
      completedDeliveriesCount: int(raw.work_stats.completed_deliveries_count),
      lastInspectionEndAt: raw.work_stats.last_inspection_end_at,
    },
    createdAt: raw.created_at,
    rating:
      raw.rating != null && Number.isFinite(Number(raw.rating))
        ? Number(raw.rating)
        : null,
    adminComment: raw.admin_comment,
  };
}

export async function fetchMechanicProfile(): Promise<MechanicProfile> {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-profile`;
  const raw = await authGetJson<RawProfile>(url);
  return mapProfile(raw);
}
