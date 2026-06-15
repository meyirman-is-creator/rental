import { getRestApiOrigin } from "@/shared/network";

// Базовый префикс API v2 осмотра. Все обёртки строят URL отсюда,
// чтобы при переименовании префикса менять в одном месте.
export const v2Base = () =>
  `${getRestApiOrigin()}/api/v2/mechanic-inspections`;

export const v2Url = (path: string) => `${v2Base()}${path}`;
