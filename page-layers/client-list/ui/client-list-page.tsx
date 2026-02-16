"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK_CARS } from "@/shared/constants/mock-cars";
import { Car, CarBodyType } from "@/shared/types/car";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { formatPrice } from "@/shared/lib/utils";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setSelectedCar } from "@/page-layers/client-map/model/clientMapSlice";
import { IoCarSportOutline } from "react-icons/io5";
import {
  MdKeyboardArrowDown,
  MdSearch,
  MdClose,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";
import styles from "./client-list-page.module.scss";

const BODY_TYPE_LABELS: Record<string, string> = {
  SEDAN: "Седан",
  SUV: "Внедорожник",
  CROSSOVER: "Кроссовер",
  COUPE: "Купе",
  HATCHBACK: "Хэтчбек",
  CONVERTIBLE: "Кабриолет",
  WAGON: "Универсал",
  MINIBUS: "Минивэн",
  ELECTRIC: "Электро",
};

// ─── Bottom Sheet ─────────────────────────────────────────────
function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className={styles.sheetBackdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.sheetHandle} />
        <h2 className={styles.sheetTitle}>{title}</h2>
        {subtitle && <p className={styles.sheetSubtitle}>{subtitle}</p>}
        <div className={styles.sheetBody}>{children}</div>
      </div>
    </div>
  );
}

// ─── Слайдер фото ─────────────────────────────────────────────
function CardPhotoSlider({
  photos,
  name,
  rented,
}: {
  photos: string[];
  name: string;
  rented: boolean;
}) {
  const [index, setIndex] = useState(0);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos]
  );

  if (urls.length === 0) {
    return (
      <div className={`${styles.cardPhoto} ${rented ? styles.cardPhotoRented : ""}`}>
        <div className={styles.cardPhotoPlaceholder}>
          <IoCarSportOutline size={40} />
        </div>
      </div>
    );
  }

  const hasMultiple = urls.length > 1;
  const prev = () =>
    setIndex((i) => (i - 1 + urls.length) % urls.length);
  const next = () =>
    setIndex((i) => (i + 1) % urls.length);

  return (
    <div className={`${styles.cardPhoto} ${rented ? styles.cardPhotoRented : ""}`}>
      <img
        src={urls[index] ?? urls[0]}
        alt={name}
        className={styles.cardPhotoImg}
      />

      {hasMultiple && (
        <>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowLeft}`}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Предыдущее фото"
          >
            <MdChevronLeft size={22} />
          </button>
          <button
            type="button"
            className={`${styles.cardArrow} ${styles.cardArrowRight}`}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Следующее фото"
          >
            <MdChevronRight size={22} />
          </button>
          <div className={styles.cardPhotoDots}>
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.cardPhotoDot} ${i === index ? styles.cardPhotoDotActive : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={`Фото ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Карточка авто ────────────────────────────────────────────
function CarCard({
  car,
  onFreeCarClick,
}: {
  car: Car;
  onFreeCarClick?: (car: Car) => void;
}) {
  const isFree = car.status.toUpperCase() === "FREE";

  const handleClick = () => {
    if (isFree && onFreeCarClick) {
      onFreeCarClick(car);
    }
  };

  return (
    <div className={styles.card} onClick={handleClick}>
      <CardPhotoSlider
        photos={car.photos ?? []}
        name={car.name}
        rented={!isFree}
      />
      <div className={styles.cardBottom}>
        <div className={styles.cardBottomLeft}>
          <h3 className={styles.cardName}>{car.name}</h3>
          <span
            className={`${styles.cardStatus} ${isFree ? styles.cardStatusFree : styles.cardStatusRented}`}
          >
            {isFree ? "Свободна" : "В аренде"}
          </span>
        </div>
        <span className={styles.cardPlate}>{car.plate_number}</span>
      </div>

      <div className={styles.cardPrices}>
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>мин</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_minute)}
          </span>
        </div>
        <div className={styles.cardPriceDivider} />
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>час</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_hour)}
          </span>
        </div>
        <div className={styles.cardPriceDivider} />
        <div className={styles.cardPriceItem}>
          <span className={styles.cardPriceLabel}>сутки</span>
          <span className={styles.cardPriceValue}>
            {formatPrice(car.price_per_day)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Main List Page ───────────────────────────────────────────
export function ClientListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState("");
  const [bodyTypes, setBodyTypes] = useState<Set<string>>(new Set());
  const [freeOnly, setFreeOnly] = useState(false);
  const [activeSheet, setActiveSheet] = useState<"body" | null>(null);

  const handleFreeCarClick = (car: Car) => {
    dispatch(setSelectedCar(car));
    router.push("/client/map");
  };

  const filteredCars = useMemo(() => {
    let list = MOCK_CARS;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }
    if (bodyTypes.size > 0) {
      list = list.filter((c) =>
        bodyTypes.has(String(c.body_type).toUpperCase())
      );
    }
    if (freeOnly) {
      list = list.filter((c) => c.status.toUpperCase() === "FREE");
    }
    return list;
  }, [search, bodyTypes, freeOnly]);

  const toggle = (
    set: Set<string>,
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    val: string
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  return (
    <div className={styles.container}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <h1 className={styles.title}>Список авто</h1>
      </div>

      {/* ── Search ── */}
      <div className={styles.searchWrap}>
        <MdSearch className={styles.searchIcon} size={20} aria-hidden />
        <input
          className={styles.searchInput}
          type="search"
          placeholder="Поиск по названию..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Поиск автомобилей"
        />
        {search && (
          <button
            type="button"
            className={styles.searchClear}
            onClick={() => setSearch("")}
            aria-label="Очистить поиск"
          >
            <MdClose size={18} aria-hidden />
          </button>
        )}
      </div>

      {/* ── Filter pills ── */}
      <div className={styles.filterBar}>
        <button
          type="button"
          className={`${styles.filterPill} ${bodyTypes.size > 0 ? styles.filterPillActive : ""}`}
          onClick={() => setActiveSheet("body")}
        >
          <span>Тип кузова</span>
          {bodyTypes.size > 0 ? (
            <span className={styles.filterBadge}>{bodyTypes.size}</span>
          ) : (
            <MdKeyboardArrowDown size={18} />
          )}
        </button>

        <button
          type="button"
          className={`${styles.filterPill} ${freeOnly ? styles.filterPillActive : ""}`}
          onClick={() => setFreeOnly((v) => !v)}
        >
          <span>Только свободные</span>
        </button>
      </div>

      {/* ── Count ── */}
      <p className={styles.carCount}>
        Доступные машины: {filteredCars.length}
      </p>

      {/* ── Car list ── */}
      <div className={styles.list}>
        {filteredCars.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            onFreeCarClick={handleFreeCarClick}
          />
        ))}
        {filteredCars.length === 0 && (
          <div className={styles.empty}>
            <p>Ничего не найдено</p>
          </div>
        )}
      </div>

      {/* ── Bottom sheet: тип кузова ── */}
      <BottomSheet
        open={activeSheet === "body"}
        onClose={() => setActiveSheet(null)}
        title="Тип кузова"
        subtitle="Выберите несколько из типов"
      >
        {Object.values(CarBodyType).map((val) => (
          <button
            key={val}
            type="button"
            className={`${styles.sheetOption} ${bodyTypes.has(val) ? styles.sheetOptionActive : ""}`}
            onClick={() => toggle(bodyTypes, setBodyTypes, val)}
          >
            {BODY_TYPE_LABELS[val] ?? val}
          </button>
        ))}
      </BottomSheet>
    </div>
  );
}
