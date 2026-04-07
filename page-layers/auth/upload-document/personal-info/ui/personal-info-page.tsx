"use client";

import { PersonalInfoForm, usePersonalInfo } from "@/features/auth/upload-document/personal-info";

export function PersonalInfoPage() {
  const props = usePersonalInfo();
  return <PersonalInfoForm {...props} />;
}
