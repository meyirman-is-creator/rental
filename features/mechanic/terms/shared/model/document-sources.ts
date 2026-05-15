import { authFetch } from "@/entities/auth/session";
import { getRestApiOrigin } from "@/shared/network";
import {
  mechanicTermsDocUrl,
  type MechanicTermsLegalDocKey,
  MECHANIC_TERMS_LEGAL_DOCS,
} from "./types";
import type { MechanicDocumentSource } from "./use-mechanic-document-html";

/** Public static template located at `/docs/html/<file>`. */
export function staticTemplateSource(file: string): MechanicDocumentSource {
  const url = mechanicTermsDocUrl(file);
  return {
    key: `static:${url}`,
    async load() {
      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "text/html" },
        cache: "no-cache",
      });
      if (!res.ok) throw new Error(String(res.status));
      return res.text();
    },
  };
}

export function legalDocumentSource(
  key: MechanicTermsLegalDocKey,
): MechanicDocumentSource {
  return staticTemplateSource(MECHANIC_TERMS_LEGAL_DOCS[key].file);
}

/**
 * Filled-in inspection contract from backend (with mechanic + rental + car
 * data substituted). Requires Bearer auth, so we use `authFetch`.
 */
export function inspectionContractSource(
  inspectionId: string,
  contractType: string,
): MechanicDocumentSource {
  const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(inspectionId)}/contracts/${encodeURIComponent(contractType)}`;
  return {
    key: `inspection-contract:${inspectionId}:${contractType}`,
    async load() {
      const res = await authFetch(url, { method: "GET" });
      return res.text();
    },
  };
}
