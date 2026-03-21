"use client";

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import styles from "./custom-date-picker.module.scss";

interface CustomDatePickerProps {
  value: string;
  onChange: (dateStr: string) => void;
  minYear?: number;
  maxYear?: number;
  /** Ограничение: дата не раньше (YYYY-MM-DD). Для сроков действия — завтра. */
  minDate?: string;
  /** Ограничение: дата не позже (YYYY-MM-DD). Для даты рождения — сегодня. */
  maxDate?: string;
  hasError?: boolean;
  id?: string;
  monthNames: string[];
  placeholderYear?: string;
  placeholderMonth?: string;
  placeholderDay?: string;
}

function getDaysInMonth(year: number, month: number): number {
  if (!year || !month) return 31;
  return new Date(year, month, 0).getDate();
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function CustomDatePicker({
  value,
  onChange,
  minYear = 1940,
  maxYear = 2025,
  minDate,
  maxDate,
  hasError = false,
  id,
  monthNames,
  placeholderYear = "Год",
  placeholderMonth = "Мес",
  placeholderDay = "День",
}: CustomDatePickerProps) {
  const minY = minDate ? parseInt(minDate.slice(0, 4), 10) : null;
  const minM = minDate ? parseInt(minDate.slice(5, 7), 10) : null;
  const minD = minDate ? parseInt(minDate.slice(8, 10), 10) : null;
  const maxY = maxDate ? parseInt(maxDate.slice(0, 4), 10) : null;
  const maxM = maxDate ? parseInt(maxDate.slice(5, 7), 10) : null;
  const maxD = maxDate ? parseInt(maxDate.slice(8, 10), 10) : null;
  const getMonthLabel = useCallback(
    (m: number) => (monthNames[m - 1] || pad(m)),
    [monthNames]
  );

  const parsed = useMemo(() => {
    if (!value) return { y: "", m: 0, d: "" };
    const [yy, mm, dd] = value.split("-");
    return { y: yy || "", m: mm ? parseInt(mm, 10) : 0, d: dd ? String(parseInt(dd, 10)) : "" };
  }, [value]);

  const [yearText, setYearText] = useState(parsed.y);
  const [selectedMonth, setSelectedMonth] = useState(parsed.m);
  const [monthSearch, setMonthSearch] = useState("");
  const [dayText, setDayText] = useState(parsed.d);

  const [focusedField, setFocusedField] = useState<"year" | "month" | "day" | null>(null);

  const yearRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setYearText(parsed.y);
    setSelectedMonth(parsed.m);
    setDayText(parsed.d);
  }, [parsed.y, parsed.m, parsed.d]);

  const emitChange = useCallback(
    (y: string, m: number, d: string) => {
      const yn = parseInt(y, 10);
      const dn = parseInt(d, 10);
      if (yn && m >= 1 && m <= 12 && dn >= 1 && dn <= getDaysInMonth(yn, m)) {
        onChange(`${yn}-${pad(m)}-${pad(dn)}`);
      } else if (!y && !m && !d) {
        onChange("");
      }
    },
    [onChange]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocusedField(null);
        setMonthSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const effectiveMinYear = minY != null ? Math.max(minYear, minY) : minYear;
  const effectiveMaxYear = maxY != null ? Math.min(maxYear, maxY) : maxYear;

  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = effectiveMaxYear; y >= effectiveMinYear; y--) arr.push(y);
    return arr;
  }, [effectiveMinYear, effectiveMaxYear]);

  const filteredYears = useMemo(() => {
    if (!yearText) return years;
    return years.filter((y) => String(y).includes(yearText));
  }, [years, yearText]);

  const currentYearNum = parseInt(yearText, 10) || null;

  const months = useMemo(() => {
    let list = Array.from({ length: 12 }, (_, i) => i + 1);
    if (minM != null && minY != null && currentYearNum === minY) {
      list = list.filter((m) => m >= minM);
    }
    if (maxM != null && maxY != null && currentYearNum === maxY) {
      list = list.filter((m) => m <= maxM);
    }
    return list;
  }, [currentYearNum, minY, minM, maxY, maxM]);

  const filteredMonths = useMemo(() => {
    if (!monthSearch) return months;
    return months.filter((m) => String(m).startsWith(monthSearch));
  }, [months, monthSearch]);

  const days = useMemo(() => {
    const yn = parseInt(yearText, 10) || 2000;
    const mn = selectedMonth || 1;
    const count = getDaysInMonth(yn, mn);
    let list = Array.from({ length: count }, (_, i) => i + 1);
    if (minD != null && minY != null && minM != null && yn === minY && mn === minM) {
      list = list.filter((d) => d >= minD);
    }
    if (maxD != null && maxY != null && maxM != null && yn === maxY && mn === maxM) {
      list = list.filter((d) => d <= maxD);
    }
    return list;
  }, [yearText, selectedMonth, minY, minM, minD, maxY, maxM, maxD]);

  const filteredDays = useMemo(() => {
    if (!dayText) return days;
    return days.filter((d) => String(d).startsWith(dayText));
  }, [days, dayText]);

  const handleYearChange = useCallback(
    (val: string) => {
      const digits = val.replace(/\D/g, "").slice(0, 4);
      setYearText(digits);
      if (digits.length === 4) {
        emitChange(digits, selectedMonth, dayText);
        monthRef.current?.focus();
      }
    },
    [selectedMonth, dayText, emitChange]
  );

  const handleMonthChange = useCallback(
    (val: string) => {
      const digits = val.replace(/\D/g, "").slice(0, 2);
      const n = parseInt(digits, 10);
      if (digits && (n > 12 || n < 0)) return;
      setMonthSearch(digits);
      if (digits.length === 2 || (digits.length === 1 && n > 1)) {
        if (n >= 1 && n <= 12) {
          setSelectedMonth(n);
          setMonthSearch("");
          emitChange(yearText, n, dayText);
          setFocusedField(null);
          dayRef.current?.focus();
        }
      }
    },
    [yearText, dayText, emitChange]
  );

  const handleDayChange = useCallback(
    (val: string) => {
      const digits = val.replace(/\D/g, "").slice(0, 2);
      const n = parseInt(digits, 10);
      const maxD = getDaysInMonth(parseInt(yearText, 10) || 2000, selectedMonth || 1);
      if (digits && (n > maxD || n < 0)) return;
      setDayText(digits);
      emitChange(yearText, selectedMonth, digits);
    },
    [yearText, selectedMonth, emitChange]
  );

  const selectYear = useCallback(
    (y: number) => {
      const s = String(y);
      setYearText(s);
      emitChange(s, selectedMonth, dayText);
      setFocusedField(null);
      monthRef.current?.focus();
    },
    [selectedMonth, dayText, emitChange]
  );

  const selectMonth = useCallback(
    (m: number) => {
      setSelectedMonth(m);
      setMonthSearch("");
      emitChange(yearText, m, dayText);
      setFocusedField(null);
      dayRef.current?.focus();
    },
    [yearText, dayText, emitChange]
  );

  const selectDay = useCallback(
    (d: number) => {
      const s = String(d);
      setDayText(s);
      emitChange(yearText, selectedMonth, s);
      setFocusedField(null);
    },
    [yearText, selectedMonth, emitChange]
  );

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.row}>
        <div className={`${styles.col} ${styles.colYear}`}>
          <input
            ref={yearRef}
            id={id}
            type="tel"
            inputMode="numeric"
            className={`${styles.input} ${hasError ? styles.inputError : ""}`}
            placeholder={placeholderYear}
            value={yearText}
            onChange={(e) => handleYearChange(e.target.value)}
            onFocus={() => setFocusedField("year")}
            maxLength={4}
            autoComplete="off"
          />
          {focusedField === "year" && filteredYears.length > 0 && (
            <div className={styles.dropdown}>
              {filteredYears.map((y) => (
                <button
                  key={y}
                  type="button"
                  className={`${styles.option} ${String(y) === yearText ? styles.optionActive : ""}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectYear(y)}
                >
                  {y}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={`${styles.col} ${styles.colMonth}`}>
          <input
            ref={monthRef}
            type="text"
            inputMode="numeric"
            className={`${styles.input} ${hasError ? styles.inputError : ""}`}
            placeholder={placeholderMonth}
            value={focusedField === "month" && monthSearch ? monthSearch : (selectedMonth ? getMonthLabel(selectedMonth) : "")}
            onChange={(e) => handleMonthChange(e.target.value)}
            onFocus={() => {
              setMonthSearch("");
              setFocusedField("month");
            }}
            maxLength={2}
            autoComplete="off"
          />
          {focusedField === "month" && filteredMonths.length > 0 && (
            <div className={styles.dropdown}>
              {filteredMonths.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`${styles.option} ${m === selectedMonth ? styles.optionActive : ""}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectMonth(m)}
                >
                  {getMonthLabel(m)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.col}>
          <input
            ref={dayRef}
            type="tel"
            inputMode="numeric"
            className={`${styles.input} ${hasError ? styles.inputError : ""}`}
            placeholder={placeholderDay}
            value={dayText}
            onChange={(e) => handleDayChange(e.target.value)}
            onFocus={() => setFocusedField("day")}
            maxLength={2}
            autoComplete="off"
          />
          {focusedField === "day" && filteredDays.length > 0 && (
            <div className={styles.dropdown}>
              {filteredDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`${styles.option} ${String(d) === dayText ? styles.optionActive : ""}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectDay(d)}
                >
                  {pad(d)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
