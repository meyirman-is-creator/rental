"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { setCitizenKz } from "@/entities/client";
import { getMe, getMyApplication, saveMeCache } from "@/entities/auth";

export function useChooseCitizenship() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toDateOnly = useCallback(
    (v: string | null | undefined) =>
      v && typeof v === "string" && v.length >= 10 ? v.slice(0, 10) : "",
    []
  );

  const handleSelect = useCallback(
    async (isCitizen: boolean) => {
      setError(null);
      setLoading(true);
      try {
        await setCitizenKz(isCitizen);
        const [me, application] = await Promise.all([getMe(), getMyApplication()]);
        const iin = application?.iin ?? me.iin ?? null;
        const birthDate = toDateOnly(me.birthDate);
        const driverLicenseExpiry = toDateOnly(me.driversLicenseExpiry);
        const expiry = toDateOnly(application?.idCardExpiry);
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
          iin,
          passportNumber: me.passportNumber,
          birthDate,
          driverLicenseExpiry,
          idCardExpiry: expiry,
          passportExpiry: expiry,
        });
        const params = new URLSearchParams();
        params.set("citizen", String(isCitizen));
        if (me.firstName) params.set("firstName", me.firstName);
        if (me.lastName) params.set("lastName", me.lastName);
        if (iin) params.set("iin", iin);
        if (me.passportNumber) params.set("passportNumber", me.passportNumber);
        if (birthDate) params.set("birthDate", birthDate);
        if (!isCitizen && expiry) {
          params.set("passportExpiry", expiry);
          params.set("idCardExpiry", expiry);
        }
        router.push(`/auth/upload-document/informations?${params.toString()}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [router, toDateOnly]
  );

  const handleSelectYes = useCallback(() => handleSelect(true), [handleSelect]);
  const handleSelectNo = useCallback(() => handleSelect(false), [handleSelect]);

  return {
    loading,
    error,
    handleSelectYes,
    handleSelectNo,
  };
}
