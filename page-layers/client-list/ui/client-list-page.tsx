"use client";

import React, { useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { Car } from "@/shared/types/car";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { selectVehicles } from "@/entities/client";
import { setSelectedCar } from "@/page-layers/client-map/model/clientMapSlice";
import { CarListHeader, CarList } from "@/widgets/car-list";
import styles from "./client-list-page.module.scss";

export function ClientListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const t = useTranslations("clientList");
  const { setHeader } = useClientAppHeader();
  const [search, setSearch] = useState("");

  useLayoutEffect(() => {
    setHeader({ title: t("title"), left: null, right: null });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader]);
  const [bodyTypes, setBodyTypes] = useState<Set<string>>(new Set());
  const [freeOnly, setFreeOnly] = useState(false);
  const [bodySheetOpen, setBodySheetOpen] = useState(false);

  const handleFreeCarClick = (car: Car) => {
    dispatch(setSelectedCar(car));
    router.push("/client/map");
  };

  const vehicles = useAppSelector(selectVehicles);
  const filteredCars = useMemo(() => {
    // показываем только машины со статусами FREE / OCCUPIED / IN_USE
    let list = vehicles.filter((c) => {
      const status = c.status.toUpperCase();
      return status === "FREE" || status === "OCCUPIED" || status === "IN_USE";
    });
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
  }, [vehicles, search, bodyTypes, freeOnly]);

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
