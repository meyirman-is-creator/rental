"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { X, ChevronDown, UserPlus } from "lucide-react";
import type { InviteGuarantorRequestDto } from "@/entities/client/guarantor";
import { inviteApiErrorToModalKey } from "../model/map-invite-api-error";
import { COUNTRIES, type CountryOption } from "../model/countries";
import styles from "./invite-guarantor-modal.module.scss";

interface InviteGuarantorModalProps {
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: InviteGuarantorRequestDto) => void;
}

/** Как в azv-front rent-interest: только цифры/пробел/дефис, без маски. */
function sanitizeInvitePhoneInput(value: string, maxDigits: number): string {
  const cleaned = value.replace(/[^\d\s-]/g, "");
  let digitCount = 0;
  let result = "";
  for (const ch of cleaned) {
    if (/\d/.test(ch)) {
      if (digitCount >= maxDigits) continue;
      digitCount += 1;
    }
    result += ch;
  }
  return result;
}

export function InviteGuarantorModal({
  busy,
  error,
  onClose,
  onSubmit,
}: InviteGuarantorModalProps) {
  const t = useTranslations("clientGuarantor.invite");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [country, setCountry] = useState<CountryOption>(COUNTRIES[0]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const countrySearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pickerOpen) setPickerOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, pickerOpen]);

  useLayoutEffect(() => {
    if (!pickerOpen) return;
    const id = requestAnimationFrame(() => {
      countrySearchRef.current?.focus();
      countrySearchRef.current?.select?.();
    });
    return () => cancelAnimationFrame(id);
  }, [pickerOpen]);

  // При закрытии пикера — сбрасываем поисковую строку.
  useEffect(() => {
    if (!pickerOpen) setSearch("");
  }, [pickerOpen]);

  const digits = useMemo(() => phone.replace(/\D/g, ""), [phone]);
  const valid = digits.length === country.length && !busy;
  const errorKey = error ? inviteApiErrorToModalKey(error) : null;

  // Фолбэки на случай, если dev-сервер ещё не подгрузил новые ключи
  // переводов — без них пользователь видит «clientGuarantor.invite…» в плейсхолдере.
  const searchPlaceholder = t.has("countrySearchPlaceholder")
    ? t("countrySearchPlaceholder")
    : "Поиск страны или кода";
  const countryEmptyText = t.has("countryEmpty")
    ? t("countryEmpty")
    : "Ничего не найдено";

  const filteredCountries = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return COUNTRIES;
    return COUNTRIES.filter((c) => {
      if (c.name.toLowerCase().includes(query)) return true;
      if (c.iso.toLowerCase().includes(query)) return true;
      const dialQuery = query.replace(/^\+/, "");
      if (dialQuery && c.dial.startsWith(dialQuery)) return true;
      return false;
    });
  }, [search]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(sanitizeInvitePhoneInput(e.target.value, country.length));
  };

  const handlePickCountry = (option: CountryOption) => {
    setCountry(option);
    setPickerOpen(false);
    // Если в новом формате цифр стало больше допустимого — обрежем.
    setPhone((prev) => sanitizeInvitePhoneInput(prev, option.length));
  };

  const handleSubmit = () => {
    if (!valid) return;
    onSubmit({
      phone: `${country.dial}${digits}`,
      reason: reason.trim() || null,
    });
  };

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-guarantor-modal-title"
      aria-describedby="invite-guarantor-modal-description"
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <p
          id="invite-guarantor-modal-description"
          className={styles.visuallyHidden}
        >
          {t("dialogDescription")}
        </p>
        <header className={styles.header}>
          <span className={styles.iconBox} aria-hidden>
            <UserPlus size={18} strokeWidth={1.8} />
          </span>
          <h2 id="invite-guarantor-modal-title" className={styles.title}>
            {t("title")}
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("close")}
          >
            <X size={18} strokeWidth={1.8} aria-hidden />
          </button>
        </header>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="invite-phone">
            {t("phoneLabel")} <span className={styles.req}>*</span>
          </label>
          <div className={styles.phoneRow}>
            <button
              type="button"
              className={styles.cc}
              onClick={() => setPickerOpen((v) => !v)}
              aria-haspopup="dialog"
              aria-expanded={pickerOpen}
              aria-controls="invite-country-sheet"
              aria-label={`${t("countryCodeAria")}: ${country.name}, +${country.dial}`}
              disabled={busy}
            >
              <span className={styles.ccFlag} aria-hidden>
                {country.flag}
              </span>
              <span>+{country.dial}</span>
              <span
                className={`${styles.ccChevron} ${
                  pickerOpen ? styles.ccChevronOpen : ""
                }`}
                aria-hidden
              >
                <ChevronDown size={16} strokeWidth={1.8} />
              </span>
            </button>
            <input
              id="invite-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={handlePhoneChange}
              placeholder={t("phonePlaceholder")}
              aria-describedby="invite-phone-hint"
              className={styles.phoneInput}
              disabled={busy}
            />
          </div>
          <p id="invite-phone-hint" className={styles.fieldHint}>
            {t("phoneHint")}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="invite-reason">
            {t("reasonLabel")}{" "}
            <span className={styles.optional}>{t("reasonOptional")}</span>
          </label>
          <textarea
            id="invite-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("reasonPlaceholder")}
            rows={3}
            maxLength={500}
            className={styles.reasonInput}
            disabled={busy}
          />
        </div>

        {errorKey && (
          <p className={styles.error} role="alert">
            {t(`errors.${errorKey}`)}
          </p>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={busy}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.submitBtn}
            onClick={handleSubmit}
            disabled={!valid}
            aria-busy={busy}
            aria-label={busy ? t("submitting") : undefined}
          >
            {busy ? (
              <>
                <span className={styles.spinner} aria-hidden />
                <span className={styles.visuallyHidden}>
                  {t("submitting")}
                </span>
              </>
            ) : (
              t("submit")
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const countrySheetPortal =
    pickerOpen && typeof document !== "undefined"
      ? createPortal(
          <div className={styles.countrySheetRoot} role="presentation">
            <button
              type="button"
              className={styles.countrySheetBackdrop}
              aria-label={t("countrySheetBackdropLabel")}
              onClick={() => setPickerOpen(false)}
            />
            <div
              id="invite-country-sheet"
              className={styles.countrySheetPanel}
              role="dialog"
              aria-modal="true"
              aria-labelledby="invite-country-sheet-title"
            >
              <div className={styles.countrySheetToolbar}>
                <h3
                  id="invite-country-sheet-title"
                  className={styles.countrySheetTitle}
                >
                  {t("countryPickerTitle")}
                </h3>
                <button
                  type="button"
                  className={styles.countrySheetCloseBtn}
                  onClick={() => setPickerOpen(false)}
                  aria-label={t("close")}
                >
                  <X size={18} strokeWidth={1.8} aria-hidden />
                </button>
              </div>
              <div className={styles.countrySheetSearchWrap}>
                <input
                  ref={countrySearchRef}
                  type="search"
                  inputMode="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className={styles.countrySheetSearch}
                  aria-label={searchPlaceholder}
                  autoCapitalize="off"
                  autoCorrect="off"
                />
              </div>
              {filteredCountries.length === 0 ? (
                <p className={styles.countrySheetEmpty}>{countryEmptyText}</p>
              ) : (
                <ul role="listbox" className={styles.countrySheetList}>
                  {filteredCountries.map((option) => {
                    const selected = option.iso === country.iso;
                    return (
                      <li key={option.iso}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => handlePickCountry(option)}
                          className={`${styles.countrySheetItem} ${
                            selected ? styles.countrySheetItemSelected : ""
                          }`}
                        >
                          <span className={styles.countryItemFlag} aria-hidden>
                            {option.flag}
                          </span>
                          <span className={styles.countryItemName}>
                            {option.name}
                          </span>
                          <span className={styles.countryItemDial}>
                            +{option.dial}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return typeof document !== "undefined" ? (
    <>
      {createPortal(content, document.body)}
      {countrySheetPortal}
    </>
  ) : null;
}
