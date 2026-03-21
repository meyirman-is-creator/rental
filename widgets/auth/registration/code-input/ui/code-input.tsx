"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import styles from "./code-input.module.scss";

interface CodeInputProps {
  length: number;
  onComplete: (code: string) => void;
  variant?: "sms" | "email";
}

export function CodeInput({ length, onComplete, variant = "sms" }: CodeInputProps) {
  const [code, setCode] = useState<string[]>(() => Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const codeString = code.join("");

  useEffect(() => {
    if (codeString.length === length) {
      onComplete(codeString);
    }
  }, [codeString, length, onComplete]);

  const setDigit = useCallback((index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setCode((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [length]);

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        setDigit(index - 1, "");
      }
    },
    [code, setDigit]
  );

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    setCode((prev) => {
      const next = [...prev];
      pasted.split("").forEach((char, i) => (next[i] = char));
      return next;
    });
    const focusIndex = Math.min(pasted.length, length - 1);
    inputRefs.current[focusIndex]?.focus();
  }, [length]);

  const reset = useCallback(() => {
    setCode(Array(length).fill(""));
    inputRefs.current[0]?.focus();
  }, [length]);

  const variantClass = variant === "email" ? styles.email : styles.sms;

  return (
    <div className={`${styles.codeRow} ${variantClass}`} onPaste={handlePaste}>
      {code.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="tel"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          className={styles.codeInput}
          value={digit}
          onChange={(e) => setDigit(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
        />
      ))}
    </div>
  );
}
