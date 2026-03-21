"use client";

import { useState, useCallback } from "react";

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

function getMockState() {
  try {
    const { mockState } = require("@/entities/auth/api/mock-state");
    return mockState;
  } catch {
    return null;
  }
}

export function MockDevPanel() {
  const [open, setOpen] = useState(false);
  const [, forceUpdate] = useState(0);

  const refresh = useCallback(() => forceUpdate((n) => n + 1), []);

  if (!IS_MOCK) return null;

  const state = getMockState();
  if (!state) return null;

  const user = state.user;

  const handleReset = () => {
    state.reset();
    window.location.href = "/auth";
  };

  const handleSkipToDocuments = () => {
    state.updateUser({
      phone: "+77714652516",
      firstName: "Тест",
      lastName: "Тестов",
      middleName: "Тестович",
      email: "test@example.com",
      isPhoneVerified: true,
      isEmailVerified: true,
      isContractsSigned: true,
      userAgreementSigned: true,
      consentSigned: true,
      mainContractSigned: true,
    });
    window.location.href = "/auth/upload-document";
  };

  const handleSkipToPhotos = () => {
    state.updateUser({
      phone: "+77714652516",
      firstName: "Тест",
      lastName: "Тестов",
      middleName: "Тестович",
      email: "test@example.com",
      isPhoneVerified: true,
      isEmailVerified: true,
      isContractsSigned: true,
      userAgreementSigned: true,
      consentSigned: true,
      mainContractSigned: true,
      isCitizenKz: true,
      isInformationsFilled: true,
      iin: "990101350123",
      birthDate: "1999-01-01",
    });
    window.location.href = "/auth/upload-document/photos?citizen=true";
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 16,
        right: 16,
        zIndex: 99999,
        fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <button
        onClick={() => {
          setOpen(!open);
          refresh();
        }}
        style={{
          background: "#ff6b00",
          color: "#fff",
          padding: "8px 16px",
          borderRadius: 8,
          border: "none",
          cursor: "pointer",
          fontWeight: 600,
          fontSize: 13,
          boxShadow: "0 2px 12px rgba(255,107,0,0.4)",
        }}
      >
        MOCK
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            bottom: 44,
            right: 0,
            width: 300,
            background: "#1a1a2e",
            color: "#eee",
            borderRadius: 12,
            padding: 16,
            fontSize: 12,
            maxHeight: 420,
            overflow: "auto",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
            Mock Dev Panel
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 6, color: "#aaa" }}>
              Quick Jump
            </div>
            <button
              onClick={handleSkipToDocuments}
              style={btnStyle}
            >
              Skip to Documents
            </button>
            <button
              onClick={handleSkipToPhotos}
              style={btnStyle}
            >
              Skip to Photos (KZ)
            </button>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 6, color: "#aaa" }}>
              User State
            </div>
            <div style={{ lineHeight: 1.8 }}>
              <Row label="phone" value={user.phone} done={user.isPhoneVerified} />
              <Row label="email" value={user.email} done={user.isEmailVerified} />
              <Row label="contracts" done={user.isContractsSigned === true} />
              <Row label="citizenKz" value={String(user.isCitizenKz)} />
              <Row label="info" done={user.isInformationsFilled === true} />
              <Row label="photos" done={user.isPhotosUploaded === true} />
              <Row label="certs" done={user.isCertificatesUploaded} />
            </div>
          </div>

          <button
            onClick={handleReset}
            style={{
              ...btnStyle,
              background: "#e74c3c",
              borderColor: "#e74c3c",
            }}
          >
            Reset All
          </button>
        </div>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "6px 10px",
  marginBottom: 4,
  background: "#16213e",
  color: "#eee",
  border: "1px solid #333",
  borderRadius: 6,
  cursor: "pointer",
  textAlign: "left" as const,
  fontSize: 12,
};

function Row({
  label,
  value,
  done,
}: {
  label: string;
  value?: string | null;
  done?: boolean;
}) {
  const icon = done ? "\u2705" : "\u274C";
  const display = value ?? (done !== undefined ? icon : "\u2014");
  return (
    <div>
      <span style={{ color: "#888", marginRight: 6 }}>{label}:</span>
      {done !== undefined && <span style={{ marginRight: 4 }}>{icon}</span>}
      {value && <span>{value}</span>}
    </div>
  );
}
