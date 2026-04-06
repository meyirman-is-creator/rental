"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "./hooks";
import { fetchMe } from "@/entities/auth/model/authSlice";
import { selectAuthStatus, selectUser } from "@/entities/auth/model/selectors";
import {
  getAccessToken,
  getRefreshToken,
  saveMeCache,
  clearTokens,
  clearMeCache,
} from "@/entities/auth/lib/token";

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const user = useAppSelector(selectUser);
  const didRun = useRef(false);

  useEffect(() => {
    if (IS_MOCK) {
      clearTokens();
      clearMeCache();
    }
  }, []);

  useEffect(() => {
    if (didRun.current) return;
    const hasToken = !!getAccessToken() || !!getRefreshToken();
    if (hasToken && status === "idle") {
      didRun.current = true;
      dispatch(fetchMe());
    }
  }, [dispatch, status]);

  useEffect(() => {
    if (!user) return;
    saveMeCache({
      id: user.id,
      isEmailVerified: user.isEmailVerified,
      isDocumentsUploaded: user.isDocumentsUploaded,
      isInformationsFilled: user.isInformationsFilled,
      isCitizenKz: user.isCitizenKz,
      isContractsSigned: user.isContractsSigned,
      isPhotosUploaded: user.isPhotosUploaded,
      isCertificatesUploaded: user.isCertificatesUploaded,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      patronymic: user.middleName,
      iin: user.iin,
      passportNumber: user.passportNumber,
      birthDate: user.birthDate,
      driverLicenseExpiry: user.driversLicenseExpiry,
      documentFrontUrl: user.documentFrontUrl,
      documentBackUrl: user.documentBackUrl,
      selfieUrl: user.selfieUrl,
    });
  }, [user]);

  return <>{children}</>;
}
