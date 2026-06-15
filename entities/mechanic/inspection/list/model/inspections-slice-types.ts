export type InspectionStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface InspectionPhoto {
  url: string;
  label: string | null;
}

export interface InspectionItem {
  id: string;
  carId: string | null;
  carPlate: string | null;
  carModel: string | null;
  status: InspectionStatus;
  comment: string | null;
  photos: InspectionPhoto[];
  startedAt: string | null;
  finishedAt: string | null;
}
