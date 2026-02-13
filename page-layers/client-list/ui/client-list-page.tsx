"use client";

import React, { useMemo, useState } from "react";
import { MOCK_CARS } from "@/shared/constants/mock-cars";
import { Car } from "@/shared/types/car";
import {
  formatPrice,
  getStatusColor,
  getStatusLabel,
} from "@/shared/lib/utils";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { useRouter } from "next/navigation";
import { MdSearch, MdClose } from "react-icons/md";
import { IoCarSportOutline } from "react-icons/io5";
import styles from "./client-list-page.module.scss";

// ─── Car Card (inline — not in shared) ──────────────────────────
function CarCard({ car }: { car: Car }) {
  const router = useRouter();
  const statusColor = getStatusColor(car.status);
  const photoUrl = getImageUrl(car.photos?.[0] ?? null);
  const isFree = car.status.toUpperCase() === "FREE";

  return (
    <div
      className={styles.card}
      onClick={() => {
        /* TODO: navigate to car detail / rental flow */
      }}
    >
      {/* Photo */}
      <div className={styles.cardPhoto}>
        {photoUrl ? (
          <img src={photoUrl} alt={car.name} />
        ) : (
          <div className={styles.cardPhotoPlaceholder}>
            <IoCarSportOutline size={32} />
          </div>
        )}
        <div
          className={styles.cardStatusDot}
          style={{ backgroundColor: statusColor }}
        />
      </div>

      {/* Info */}
      <div className={styles.cardInfo}>
        <div className={styles.cardTop}>
          <h3 className={styles.cardName}>{car.name}</h3>
          <span
            className={styles.cardStatus}
            style={{ backgroundColor: `${statusColor}18`, color: statusColor }}
          >
            {getStatusLabel(car.status)}
          </span>
        </div>

        <p className={styles.cardPlate}>{car.plate_number}</p>

        <div className={styles.cardMeta}>
          {car.year && <span>{car.year}</span>}
          {car.body_type && <span>{car.body_type}</span>}
          {car.transmission_type === "automatic" && <span>AT</span>}
          {car.fuel_level != null && <span>⛽ {Math.round(car.fuel_level)}%</span>}
        </div>

        <div className={styles.cardPriceRow}>
          <div className={styles.cardPriceMain}>
            <span className={styles.cardPriceAmount}>
              {formatPrice(car.price_per_minute)}
            </span>
            <span className={styles.cardPriceUnit}>/мин</span>
          </div>
          <div className={styles.cardPriceSecondary}>
            {formatPrice(car.price_per_hour)}/ч
          </div>
        </div>

        {isFree && (
          <button
            className={styles.cardButton}
            onClick={(e) => {
              e.stopPropagation();
              /* TODO: start rental */
            }}
          >
            Забронировать · {formatPrice(car.open_price)}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main List Page ─────────────────────────────────────────────
export function ClientListPage() {
  const [search, setSearch] = useState("");

  const filteredCars = useMemo(() => {
    if (!search.trim()) return MOCK_CARS;
    const q = search.toLowerCase();
    return MOCK_CARS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.plate_number.toLowerCase().includes(q)
    );
  }, [search]);

  const freeCars = filteredCars.filter(
    (c) => c.status.toUpperCase() === "FREE"
  );
  const otherCars = filteredCars.filter(
    (c) => c.status.toUpperCase() !== "FREE"
  );

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Автомобили</h1>
        <p className={styles.subtitle}>
          {freeCars.length} доступно из {MOCK_CARS.length}
        </p>
      </div>

      {/* Search */}
      <div className={styles.searchWrap}>
        <MdSearch className={styles.searchIcon} size={20} aria-hidden />
        <input
          className={styles.searchInput}
          type="search"
          placeholder="Поиск по марке или номеру..."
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

      {/* List */}
      <div className={styles.list}>
        {freeCars.length > 0 && (
          <>
            <div className={styles.sectionLabel}>Доступные</div>
            {freeCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </>
        )}

        {otherCars.length > 0 && (
          <>
            <div className={styles.sectionLabel}>Недоступные</div>
            {otherCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </>
        )}

        {filteredCars.length === 0 && (
          <div className={styles.empty}>
            <p>Ничего не найдено</p>
          </div>
        )}
      </div>
    </div>
  );
}
