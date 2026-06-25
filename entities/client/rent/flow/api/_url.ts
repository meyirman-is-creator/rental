import { getRestApiOrigin } from "@/shared/network";

// Базовый префикс API v2 клиентского rent'а. Все обёртки строят URL
// отсюда — переименование префикса в одном месте.
export const v2Base = () => `${getRestApiOrigin()}/api/v2/rent`;

export const v2Url = (path: string) => `${v2Base()}${path}`;
