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
import { labelForClientCommand } from "./labels";

// Клиентский overlay команды — независимая реализация от механского.
// Требование продукта: не переиспользовать между scope'ами (разный
// tone/стиль/копи-текст). Внутренняя стейт-машина по форме совпадает,
// но wiring и подписи разные.
export type ClientCommandStatus = "hidden" | "sending" | "sent" | "failed";

interface OverlayState {
  status: ClientCommandStatus;
  commandLabel: string;
  errorMessage: string | null;
}

interface ContextValue {
  showSending: (args: { command: string }) => void;
  showSent: (args: { command: string }) => void;
  showFailed: (args: { command: string; errorMessage: string }) => void;
  hide: () => void;
}

const ClientCommandStatusContext = createContext<ContextValue | null>(null);

const AUTO_HIDE_MS = 1500;

interface Props {
  children: ReactNode;
}

export function ClientCommandStatusProvider({ children }: Props) {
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
        commandLabel: labelForClientCommand(command),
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
        commandLabel: labelForClientCommand(command),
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
        commandLabel: labelForClientCommand(command),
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
    <ClientCommandStatusContext.Provider value={value}>
      {children}
      <CommandOverlay
        status={state.status}
        commandLabel={state.commandLabel}
        errorMessage={state.errorMessage}
        onDismiss={hide}
      />
    </ClientCommandStatusContext.Provider>
  );
}

export function useClientCommandStatus(): ContextValue {
  const ctx = useContext(ClientCommandStatusContext);
  if (!ctx) {
    throw new Error(
      "useClientCommandStatus must be used inside <ClientCommandStatusProvider>",
    );
  }
  return ctx;
}
