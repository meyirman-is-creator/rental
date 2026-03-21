const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const contractApi: typeof import("./api/contract-api") = USE_MOCK
  ? require("./api/contract-api.mock")
  : require("./api/contract-api");

export const signContract = contractApi.signContract;

export type { UserContractSignature } from "./model/types";
