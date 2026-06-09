"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import styles from "./chat-composer.module.scss";

interface Props {
  /** Send handler — page-layer wires this to useChatSocket().sendMessage. */
  onSend: (text: string) => void;
  /** Soft-disable input while disconnected. */
  disabled?: boolean;
  placeholder?: string;
}

export function ChatComposer({ onSend, disabled, placeholder }: Props) {
  const t = useTranslations("mechanicChat");
  const [text, setText] = useState("");
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  // Авто-рост textarea до ~6 строк.
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 144)}px`;
  }, [text]);

  const submit = useCallback(() => {
    const v = text.trim();
    if (!v) return;
    onSend(v);
    setText("");
  }, [text, onSend]);

  const handleKey = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submit();
      }
    },
    [submit],
  );

  const canSend = text.trim().length > 0;

  return (
    <form
      className={styles.composer}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className={styles.inputWrap}>
        <textarea
          ref={taRef}
          className={styles.input}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder ?? t("composerPlaceholder")}
          aria-label={t("composerPlaceholder")}
          disabled={disabled}
        />
      </div>
      <button
        type="submit"
        className={styles.sendBtn}
        aria-label={t("send")}
        title={t("send")}
        disabled={!canSend || disabled}
      >
        <Send size={18} strokeWidth={2.2} aria-hidden />
      </button>
    </form>
  );
}
