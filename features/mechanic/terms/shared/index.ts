export type {
  MechanicTermsLegalDocKey,
  MechanicTermsLegalDocDescriptor,
} from "./model/types";
export {
  MECHANIC_TERMS_LEGAL_DOCS,
  MECHANIC_TERMS_DOC_HTML_PATH,
  mechanicTermsDocUrl,
} from "./model/types";

export {
  useMechanicDocumentHtml,
  type MechanicDocumentSource,
  type UseMechanicDocumentHtmlResult,
} from "./model/use-mechanic-document-html";

export {
  staticTemplateSource,
  legalDocumentSource,
  inspectionContractSource,
} from "./model/document-sources";

export {
  MechanicDocumentViewer,
  type MechanicDocumentViewerProps,
} from "./ui/mechanic-document-viewer/mechanic-document-viewer";
