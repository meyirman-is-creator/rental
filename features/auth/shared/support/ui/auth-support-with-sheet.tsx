"use client";

import React, { useState, useCallback } from "react";
import { UploadDocumentSupports } from "@/widgets/auth/upload-document/supports";
import { AuthSupportButton } from "./auth-support-button";

export function AuthSupportWithSheet() {
  const [open, setOpen] = useState(false);
  const onOpen = useCallback(() => setOpen(true), []);
  const onClose = useCallback(() => setOpen(false), []);

  return (
    <>
      <AuthSupportButton onClick={onOpen} />
      <UploadDocumentSupports open={open} onClose={onClose} />
    </>
  );
}
