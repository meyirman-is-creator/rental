"use client";

import {
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";
import { signContract } from "@/entities/client/contract";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { fetchMe, selectUser, saveMeCache } from "@/entities/auth/session";
import { getMe } from "@/entities/auth/me";
import { getRedirectAfterLogin } from "@/entities/auth/registration";

/** Значения `ContractType` на бэкенде (POST /api/v2/auth/contract_sign), не имена enum в UPPER_CASE. */
export const SIGN_CONTRACT_TYPES = [
  "user_agreement",
  "consent_to_data_processing",
  "main_contract",
] as const;

export interface SignContractsDocTitles {
  userAgreement: string;
  personalData: string;
  mainContract: string;
}

export function useSignContracts(docTitles: SignContractsDocTitles) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  const fullName = [user?.lastName, user?.firstName, user?.middleName]
    .filter(Boolean)
    .join(" ");
  const login = user?.phone ?? "";
  /** Короткий SID; для карточки договоров показываем UUID из API (`sign_contracts.user_uid`). */
  const visitorId = user?.id ?? "";
  const userUid = user?.signContractUserUid?.trim() || visitorId;

  const [signature, setSignature] = useState("");

  useEffect(() => {
    if (user?.digitalSignature) setSignature(user.digitalSignature);
  }, [user?.digitalSignature]);

  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [signingIndex, setSigningIndex] = useState<number | null>(null);
  const [signError, setSignError] = useState<string | null>(null);
  const [docView, setDocView] = useState<{ url: string; title: string } | null>(
    null
  );

  useEffect(() => {
    if (!user) return;
    setChecks([
      !!user.userAgreementSigned,
      !!user.consentSigned,
      !!user.mainContractSigned,
    ]);
  }, [user?.userAgreementSigned, user?.consentSigned, user?.mainContractSigned, user]);

  const allChecked = checks.every(Boolean);

  const docUrls = useMemo(
    () => [
      { url: "/docs/html/user_agreement.html", title: docTitles.userAgreement },
      {
        url: "/docs/html/consent_to_the_processing_of_personaldata.html",
        title: docTitles.personalData,
      },
      { url: "/docs/html/main_contract.html", title: docTitles.mainContract },
    ],
    [docTitles.userAgreement, docTitles.personalData, docTitles.mainContract]
  );

  const openDocAt = useCallback(
    (index: number) => {
      setDocView(docUrls[index]);
    },
    [docUrls]
  );

  const closeDoc = useCallback(() => setDocView(null), []);

  const injectData = useMemo(
    () =>
      docView?.url.includes("main_contract")
        ? {
            full_name: fullName,
            login,
            client_id: visitorId,
            digital_signature: signature,
          }
        : undefined,
    [docView?.url, fullName, login, visitorId, signature]
  );

  const handleSignRow = useCallback(
    async (index: number) => {
      if (checks[index]) return;
      setSignError(null);
      setSigningIndex(index);
      try {
        const result = await signContract(SIGN_CONTRACT_TYPES[index], null, null);
        setChecks((prev) => {
          const next: [boolean, boolean, boolean] = [...prev];
          next[index] = true;
          return next;
        });
        if (result.digitalSignature) setSignature(result.digitalSignature);
      } catch (e) {
        setSignError(e instanceof Error ? e.message : String(e));
      } finally {
        setSigningIndex(null);
      }
    },
    [checks]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!allChecked) return;
      try {
        const me = await getMe();
        saveMeCache({
          id: me.id,
          isEmailVerified: me.isEmailVerified,
          isDocumentsUploaded: me.isDocumentsUploaded,
          isInformationsFilled: me.isInformationsFilled,
          isCitizenKz: me.isCitizenKz,
          isContractsSigned: me.isContractsSigned,
          isPhotosUploaded: me.isPhotosUploaded,
          isCertificatesUploaded: me.isCertificatesUploaded,
          email: me.email,
          role: me.role,
          firstName: me.firstName,
          lastName: me.lastName,
          patronymic: me.middleName,
          iin: me.iin,
          passportNumber: me.passportNumber,
          birthDate: me.birthDate,
          documentFrontUrl: me.documentFrontUrl,
          documentBackUrl: me.documentBackUrl,
          selfieUrl: me.selfieUrl,
        });
      } catch {
        // ignore
      }
      const me2 = await getMe().catch(() => null);
      const redirectUrl = me2 ? getRedirectAfterLogin(me2) : "/auth/upload-document";
      router.push(redirectUrl);
    },
    [allChecked, router]
  );

  return {
    fullName,
    login,
    visitorId,
    userUid,
    signature,
    checks,
    signingIndex,
    signError,
    allChecked,
    docView,
    injectData,
    openDocAt,
    closeDoc,
    handleSignRow,
    handleSubmit,
  };
}
