"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CommandOverlay } from "../ui/command-overlay";
import { labelForMechanicCommand } from "./labels";

// Стейт-машина overlay'я:
//   hidden       — оверлей не отрисован (baseline).
//   sending      — команда ушла на бэк, ждём ответа. Backdrop блокирует UI.
//   sent         — success. Авто-скрытие через AUTO_HIDE_MS.
//   failed       — 400/409/сеть. Кнопка «Закрыть» — ручное скрытие.
export type MechanicCommandStatus = "hidden" | "sending" | "sent" | "failed";

interface OverlayState {
  status: MechanicCommandStatus;
  commandLabel: string;
  errorMessage: string | null;
}

interface ContextValue {
  showSending: (args: { command: string }) => void;
  showSent: (args: { command: string }) => void;
  showFailed: (args: { command: string; errorMessage: string }) => void;
  hide: () => void;
}

const MechanicCommandStatusContext = createContext<ContextValue | null>(null);

const AUTO_HIDE_MS = 1500;

interface Props {
  children: ReactNode;
}

export function MechanicCommandStatusProvider({ children }: Props) {
  const [state, setState] = useState<OverlayState>({
    status: "hidden",
    commandLabel: "",
    errorMessage: null,
  });
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    setState({ status: "hidden", commandLabel: "", errorMessage: null });
  }, [clearTimer]);

  const showSending = useCallback(
    ({ command }: { command: string }) => {
      clearTimer();
      setState({
        status: "sending",
        commandLabel: labelForMechanicCommand(command),
        errorMessage: null,
      });
    },
    [clearTimer],
  );

  const showSent = useCallback(
    ({ command }: { command: string }) => {
      clearTimer();
      setState({
        status: "sent",
        commandLabel: labelForMechanicCommand(command),
        errorMessage: null,
      });
      hideTimerRef.current = setTimeout(() => {
        setState({ status: "hidden", commandLabel: "", errorMessage: null });
        hideTimerRef.current = null;
      }, AUTO_HIDE_MS);
    },
    [clearTimer],
  );

  const showFailed = useCallback(
    ({ command, errorMessage }: { command: string; errorMessage: string }) => {
      clearTimer();
      setState({
        status: "failed",
        commandLabel: labelForMechanicCommand(command),
        errorMessage,
      });
    },
    [clearTimer],
  );

  const value = useMemo<ContextValue>(
    () => ({ showSending, showSent, showFailed, hide }),
    [showSending, showSent, showFailed, hide],
  );

  return (
    <MechanicCommandStatusContext.Provider value={value}>
      {children}
      <CommandOverlay
        status={state.status}
        commandLabel={state.commandLabel}
        errorMessage={state.errorMessage}
        onDismiss={hide}
      />
    </MechanicCommandStatusContext.Provider>
  );
}

export function useMechanicCommandStatus(): ContextValue {
  const ctx = useContext(MechanicCommandStatusContext);
  if (!ctx) {
    throw new Error(
      "useMechanicCommandStatus must be used inside <MechanicCommandStatusProvider>",
    );
  }
  return ctx;
}
