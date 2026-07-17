"use client";

import React, { useCallback, useRef } from "react";

// Прячем <input type="file"> в DOM, отдаём наружу пару { open, input }.
// Ref живёт внутри хука — React 19 не запрещает такой паттерн (запрещено
// именно передавать ref-объект через props). Каждый компонент, где нужен
// пикер, вызывает хук у себя и рендерит {input} в любом месте своего JSX.

export interface HiddenFileInputApi {
  open: () => void;
  input: React.ReactElement;
}

export interface UseHiddenFileInputArgs {
  onFile: (file: File) => void;
  /** По умолчанию image/*. */
  accept?: string;
  /** По умолчанию "environment" (задняя камера на мобильных). */
  capture?: "environment" | "user";
}

const HIDDEN_STYLE: React.CSSProperties = {
  position: "absolute",
  left: "-99999px",
  width: 1,
  height: 1,
  opacity: 0,
  pointerEvents: "none",
};

export function useHiddenFileInput({
  onFile,
  accept = "image/*",
  capture = "environment",
}: UseHiddenFileInputArgs): HiddenFileInputApi {
  const ref = useRef<HTMLInputElement | null>(null);

  const open = useCallback(() => {
    ref.current?.click();
  }, []);

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      // Сброс value обязательно — иначе повторный выбор того же файла
      // не триггерит onChange (браузер считает "значение не изменилось").
      e.target.value = "";
      if (file) onFile(file);
    },
    [onFile],
  );

  const input = (
    <input
      ref={ref}
      type="file"
      accept={accept}
      capture={capture}
      onChange={onChange}
      style={HIDDEN_STYLE}
      aria-hidden
      tabIndex={-1}
    />
  );

  return { open, input };
}
