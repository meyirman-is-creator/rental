"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MOCK_CARS } from "@/shared/constants/mock-cars";
import { Car } from "@/shared/types/car";
import { useAppDispatch } from "@/shared/lib/hooks";
import { setSelectedCar } from "@/page-layers/client-map/model/clientMapSlice";
import { CarListHeader, CarList } from "@/widgets/car-list";
import styles from "./client-list-page.module.scss";

export function ClientListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const t = useTranslations("clientList");
  const [search, setSearch] = useState("");
  const [bodyTypes, setBodyTypes] = useState<Set<string>>(new Set());
  const [freeOnly, setFreeOnly] = useState(false);
  const [bodySheetOpen, setBodySheetOpen] = useState(false);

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

  return (
    <div className={styles.container}>
      <CarListHeader
        search={search}
        onSearchChange={setSearch}
        bodyTypes={bodyTypes}
        onBodyTypesChange={setBodyTypes}
        freeOnly={freeOnly}
        onFreeOnlyChange={setFreeOnly}
        bodySheetOpen={bodySheetOpen}
        onBodySheetOpenChange={setBodySheetOpen}
      />

      <p className={styles.carCount}>
        {t("availableCars", { count: filteredCars.length })}
      </p>

      <CarList cars={filteredCars} onFreeCarClick={handleFreeCarClick} />
    </div>
  );
}
