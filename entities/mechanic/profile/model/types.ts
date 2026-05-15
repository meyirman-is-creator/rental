export interface MechanicProfileIdentity {
  id: string;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  fullName: string | null;
  role: string;
}

export interface MechanicProfileContacts {
  phoneNumber: string | null;
  email: string | null;
  isVerifiedEmail: boolean;
}

export interface MechanicProfileDocuments {
  iin: string | null;
  passportNumber: string | null;
  birthDate: string | null;
  selfieUrl: string | null;
  idCardFrontUrl: string | null;
  idCardBackUrl: string | null;
  documentsVerified: boolean;
}

export interface MechanicProfileWorkStats {
  completedInspectionsCount: number;
  inProgressInspectionsCount: number;
  completedDeliveriesCount: number;
  lastInspectionEndAt: string | null;
}

export interface MechanicProfile {
  identity: MechanicProfileIdentity;
  contacts: MechanicProfileContacts;
  documents: MechanicProfileDocuments;
  workStats: MechanicProfileWorkStats;
  createdAt: string | null;
  rating: number | null;
  adminComment: string | null;
}
