"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "./hooks";
import { clearUser, fetchMe } from "@/entities/auth/session";
import { selectAuthStatus, selectUser } from "@/entities/auth/session";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveMeCache,
} from "@/entities/auth/session";

/** Второй отказ МВД — финальный отказ, дальше делать в приложении нечего. */
const ROLE_REJECT_SECOND = "REJECTSECOND";

function isSecondMvdReject(role: string | null | undefined): boolean {
  return (role ?? "").toUpperCase() === ROLE_REJECT_SECOND;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const status = useAppSelector(selectAuthStatus);
  const user = useAppSelector(selectUser);
  const didRun = useRef(false);
  const loggedOutRef = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    const hasToken = !!getAccessToken() || !!getRefreshToken();
    if (hasToken && status === "idle") {
      didRun.current = true;
      dispatch(fetchMe());
    }
  }, [dispatch, status]);

  // Авто-выход при втором отказе МВД: middleware ловит при навигации,
  // а здесь — в рантайме, когда роль прилетела свежим fetchMe/WS-апдейтом,
  // и юзер уже сидит внутри приложения. Без этого он застрял бы на
  // экране с баннером отказа.
  useEffect(() => {
    if (!user) return;
    if (!isSecondMvdReject(user.role)) return;
    if (loggedOutRef.current) return;
    loggedOutRef.current = true;
    clearTokens();
    dispatch(clearUser());
    if (!pathname?.startsWith("/auth")) {
      router.replace("/auth");
    }
  }, [user, dispatch, router, pathname]);

  useEffect(() => {
    if (!user) return;
    // На REJECTSECOND не кэшируем — параллельный эффект авто-выхода удаляет
    // куки, но порядок useEffect в одном рендере может перезаписать их обратно.
    if (isSecondMvdReject(user.role)) return;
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
      // Поля для middleware: без них он смотрит на устаревший кеш и решает
      // «бонус уже не нужен / нужен» неправильно.
      lastTransactionType: user.lastTransaction?.transactionType ?? null,
      earlyDocsBonusGranted: user.earlyDocsBonus?.granted ?? false,
      earlyDocsBonusWindowExpired: user.earlyDocsBonus?.windowExpired ?? false,
      firstName: user.firstName,
      lastName: user.lastName,
      patronymic: user.middleName,
      iin: user.iin,
      passportNumber: user.passportNumber,
      birthDate: user.birthDate,
      documentFrontUrl: user.documentFrontUrl,
      documentBackUrl: user.documentBackUrl,
      selfieUrl: user.selfieUrl,
    });
  }, [user]);

  return <>{children}</>;
}
