export type ChauffeurBillKind = "hourly" | "12h";

export type ChauffeurState = {
  billKind: ChauffeurBillKind;
  units: number;
  bodyguardOn: boolean;
  bodyguardCount: number;
};
