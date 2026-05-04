"use client";

import { useCallback } from "react";
import {
  FORTE_CHECKOUT_URL,
  convertToMinorUnits,
  getFortePublicKey,
  isForteTestMode,
} from "../lib/forte-config";

export type ForteCloseStatus =
  | "successful"
  | "failed"
  | "error"
  | "pending"
  | "redirected"
  | null;

interface InitiatePaymentParams {
  amount: number;
  description: string;
  trackingId: string;
  language?: "ru" | "kz" | "en";
  returnUrl?: string;
  onSuccess?: () => void;
  onFailed?: () => void;
  onClosed?: (status: ForteCloseStatus) => void;
}

interface UseFortePaymentOptions {
  fromWebview?: boolean;
}

const PAYMENT_METHODS_TO_HIDE = [
  ".google-pay-button",
  ".samsung-pay-button",
  ".apple-pay-button",
  ".alternative-payment-methods",
  ".alternative-payments",
  ".wallet-payments",
  ".digital-wallets",
  '[data-payment-method="google_pay"]',
  '[data-payment-method="samsung_pay"]',
  '[data-payment-method="apple_pay"]',
  ".payment-method-google",
  ".payment-method-samsung",
  ".payment-method-apple",
];

function hideAlternativePaymentMethods(): void {
  PAYMENT_METHODS_TO_HIDE.forEach((selector) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      el.style.display = "none";
    });
  });
}

function styleWidget(): void {
  const overlay = document.querySelector<HTMLElement>(".bepaid-overlay");
  const app = document.querySelector<HTMLElement>(".bepaid-app");
  const iframe = document.querySelector<HTMLIFrameElement>(
    'iframe[src*="fortebank"]',
  );

  if (overlay) {
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.backgroundColor = "rgba(15, 15, 16, 0.55)";
    overlay.style.zIndex = "9998";
  }

  if (app) {
    app.style.position = "fixed";
    app.style.top = "0";
    app.style.left = "0";
    app.style.width = "100%";
    app.style.height = "100%";
    app.style.zIndex = "9999";
    app.style.display = "flex";
    app.style.alignItems = "center";
    app.style.justifyContent = "center";
    app.style.padding = "24px";
  }

  if (iframe) {
    iframe.style.width = "100%";
    iframe.style.maxWidth = "440px";
    iframe.style.height = "100%";
    iframe.style.maxHeight = "640px";
    iframe.style.border = "none";
    iframe.style.borderRadius = "16px";
    iframe.style.boxShadow = "0 24px 60px rgba(0, 0, 0, 0.32)";
    iframe.style.background = "#fff";
  }
}

function removeWidget(): void {
  document.querySelector(".bepaid-app")?.remove();
  document.querySelector(".bepaid-overlay")?.remove();
  document.querySelector('iframe[src*="fortebank"]')?.remove();
}

export function useFortePayment({
  fromWebview = false,
}: UseFortePaymentOptions = {}) {
  const initiatePayment = useCallback(
    ({
      amount,
      description,
      trackingId,
      language = "ru",
      returnUrl,
      onSuccess,
      onFailed,
      onClosed,
    }: InitiatePaymentParams) => {
      if (typeof window === "undefined" || !window.BeGateway) {
        onFailed?.();
        return;
      }

      const params = {
        checkout_url: FORTE_CHECKOUT_URL,
        fromWebview,
        payment_method: {
          excluded_types: ["google_pay", "samsung_pay", "apple_pay"],
        },
        checkout: {
          iframe: true,
          test: isForteTestMode(),
          transaction_type: "payment",
          public_key: getFortePublicKey(),
          attempts: 3,
          order: {
            amount: convertToMinorUnits(amount, "KZT"),
            currency: "KZT",
            description,
            tracking_id: trackingId,
          },
          settings: {
            language,
            available_languages: ["ru", "en", "kz"],
            ...(returnUrl
              ? {
                  return_url: returnUrl,
                  success_url: returnUrl,
                  fail_url: returnUrl,
                }
              : {}),
            auto_return: 3,
          },
        },
        closeWidget(status: ForteCloseStatus) {
          switch (status) {
            case "successful":
              removeWidget();
              onSuccess?.();
              break;
            case "failed":
            case "error":
              removeWidget();
              onFailed?.();
              break;
            case "redirected":
              // Пользователь ушёл на 3DS / Kaspi / Freedom — не закрываем виджет
              break;
            case "pending":
            case null:
            default:
              removeWidget();
              onClosed?.(status);
          }
        },
      };

      try {
        new window.BeGateway(params).createWidget();
      } catch {
        onFailed?.();
        return;
      }

      // Стилизуем виджет и прячем альтернативные способы оплаты по мере того,
      // как DOM Forte подгружает свою разметку (она создаётся асинхронно).
      window.setTimeout(() => {
        styleWidget();
        hideAlternativePaymentMethods();

        const observer = new MutationObserver(() => {
          styleWidget();
          hideAlternativePaymentMethods();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        window.setTimeout(() => observer.disconnect(), 10_000);
      }, 100);
    },
    [fromWebview],
  );

  return { initiatePayment };
}
