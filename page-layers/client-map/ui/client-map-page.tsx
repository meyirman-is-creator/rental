"use client";

/// <reference types="google.maps" />

import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  APIProvider,
  Map,
  MapCameraChangedEvent,
  MapCameraProps,
  AdvancedMarker,
  useMap,
} from "@vis.gl/react-google-maps";
import {
  POLYGON_COORDS,
  BACKGROUND_POLYGON_COORDS,
} from "@/shared/constants/polygon";
import { MOCK_CARS } from "@/shared/constants/mock-cars";
import { Car, CarStatus } from "@/shared/types/car";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { setSelectedCar } from "../model/clientMapSlice";
import { selectSelectedCar } from "../model/selectors";
import { formatPrice } from "@/shared/lib/utils";
import { getImageUrl } from "@/shared/utils/imageUtils";
import {
  MdAdd,
  MdRemove,
  MdClose,
  MdKeyboardArrowUp,
  MdKeyboardArrowDown,
  MdChevronLeft,
  MdChevronRight,
  MdLocalGasStation,
  MdAccessTime,
  MdInfoOutline,
  MdLocationOn,
  MdLocalShipping,
  MdBadge,
  MdAccountBalanceWallet,
  MdVerified,
  MdPhone,
  MdLocalParking,
  MdSupportAgent,
  MdBatteryChargingFull,
  MdDirectionsCar,
  MdSettings,
  MdBuild,
  MdCheckCircle,
  MdCreditCard,
  MdHelpOutline,
} from "react-icons/md";
import styles from "./client-map-page.module.scss";

// ─── Zoom constraints ───────────────────────────────────────────
const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 13, CAR_FOCUS: 15 } as const;

// ─── Service Zone Polygon (rendered inside <Map>) ───────────────
function ServiceZonePolygon() {
  const map = useMap();
  const polygonsRef = useRef<google.maps.Polygon[]>([]);

  useEffect(() => {
    if (!map) return;

    const clear = () => {
      polygonsRef.current.forEach((p) => p.setMap(null));
      polygonsRef.current = [];
    };

    const draw = () => {
      clear();
      const zoom = map.getZoom() || 10;
      const polys: google.maps.Polygon[] = [];

      if (zoom >= 10) {
        const bg = new google.maps.Polygon({
          paths: [BACKGROUND_POLYGON_COORDS, POLYGON_COORDS],
          strokeWeight: 2,
          strokeColor: "#FF0000",
          strokeOpacity: 0.5,
          fillColor: "#FF0000",
          fillOpacity: 0.12,
        });
        const zone = new google.maps.Polygon({
          paths: POLYGON_COORDS,
          strokeWeight: 2,
          strokeColor: "#000000",
          strokeOpacity: 0.6,
          fillColor: "transparent",
          fillOpacity: 0,
        });
        bg.setMap(map);
        zone.setMap(map);
        polys.push(bg, zone);
      } else {
        const zone = new google.maps.Polygon({
          paths: POLYGON_COORDS,
          strokeWeight: 2,
          strokeColor: "#000000",
          strokeOpacity: 0.8,
          fillColor: "#000000",
          fillOpacity: 0.06,
        });
        zone.setMap(map);
        polys.push(zone);
      }
      polygonsRef.current = polys;
    };

    // Map style
    const grayscaleStyle = [
      { featureType: "poi", elementType: "all", stylers: [{ visibility: "off" }] },
      { featureType: "transit", elementType: "all", stylers: [{ visibility: "off" }] },
      { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
      { featureType: "administrative", elementType: "labels", stylers: [{ visibility: "off" }] },
    ];
    const styledMap = new google.maps.StyledMapType(grayscaleStyle, {
      name: "Styled",
    });
    map.mapTypes.set("styled_map", styledMap);
    map.setMapTypeId("styled_map");

    draw();
    const listener = map.addListener("zoom_changed", () =>
      setTimeout(draw, 200)
    );
    return () => {
      clear();
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  return null;
}

// ─── Car Marker ─────────────────────────────────────────────────
function CarMarker({
  car,
  isSelected,
  onClick,
}: {
  car: Car;
  isSelected: boolean;
  onClick: (car: Car) => void;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(13);

  useEffect(() => {
    if (!map) return;
    const update = () => {
      const z = map.getZoom();
      if (z !== undefined) setZoom(Math.round(z));
    };
    update();
    const listener = map.addListener("zoom_changed", update);
    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  if (car.latitude == null || car.longitude == null) return null;

  const baseW = zoom < 13 ? 14 : 18;
  const w = Math.max(12, Math.min(28, baseW));
  const h = w * (29 / 12);

  return (
    <AdvancedMarker
      position={{ lat: car.latitude, lng: car.longitude }}
      title={car.name}
      onClick={() => onClick(car)}
    >
      <div className={styles.markerWrap}>
        {/* Название всегда сверху маркера */}
        <div
          className={`${styles.markerLabel} ${isSelected ? styles.markerLabelSelected : ""}`}
        >
          <span className={styles.markerName}>{car.name}</span>
          <span className={styles.markerPlate}>{car.plate_number}</span>
        </div>
        <div
          className={styles.markerIcon}
          style={{ width: w, height: h }}
        >
          <img src="/carmarker.png" alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
      </div>
    </AdvancedMarker>
  );
}

// ─── Tariff type ────────────────────────────────────────────────
type TariffType = "minute" | "hour" | "day";

const TARIFF_LABELS: Record<TariffType, string> = {
  minute: "Минута",
  hour: "Час",
  day: "День",
};

const DRIVE_TYPE_LABELS: Record<number, string> = {
  1: "Передний",
  2: "Задний",
  3: "Полноприводный",
};

const TRANSMISSION_LABELS: Record<string, string> = {
  automatic: "Автомат",
  manual: "Механическая",
  variator: "Вариатор",
  semi_automatic: "Робот",
};

// Калькулятор поездки: константы
const DEPOSIT = 5000;
const FUEL_PER_LITER = 350;
const FREE_WAITING_MIN = 15;
const MINUTE_PRESETS = [5, 10, 15, 20, 30, 60] as const;

function pluralHours(n: number) {
  if (n === 1) return "Час";
  if (n >= 2 && n <= 4) return "Часа";
  return "Часов";
}

function pluralDays(n: number) {
  if (n === 1) return "День";
  if (n >= 2 && n <= 4) return "Дня";
  return "Дней";
}

// ─── Trip Calculator ─────────────────────────────────────────────
function TripCalculator({
  car,
  activeTariff,
  onTotalChange,
  forceOpen,
}: {
  car: Car;
  activeTariff: TariffType;
  onTotalChange: (total: number) => void;
  forceOpen?: boolean;
}) {
  const calcMode = activeTariff;
  const [calculatorOpen, setCalculatorOpen] = useState(true);

  // Open calculator when parent requests it (tariff click)
  useEffect(() => {
    if (forceOpen) setCalculatorOpen(true);
  }, [forceOpen, activeTariff]);
  const [hours, setHours] = useState(1);
  const [minutes, setMinutes] = useState(15);
  const [days, setDays] = useState(1);

  const tripCalculation = useMemo(() => {
    if (calcMode === "hour") return hours * car.price_per_hour;
    if (calcMode === "minute") return minutes * car.price_per_minute;
    return days * car.price_per_day;
  }, [calcMode, hours, minutes, days, car.price_per_hour, car.price_per_minute, car.price_per_day]);

  const total = tripCalculation + DEPOSIT + car.open_price;
  const [isFlipped, setIsFlipped] = useState(false);

  // Notify parent when total changes
  useEffect(() => {
    onTotalChange(total);
  }, [total, onTotalChange]);

  const tariff = calcMode;

  return (
    <div className={styles.calculator}>
      <div className={`${styles.calculatorFlip} ${isFlipped ? styles.calculatorFlipped : ""}`}>
        <div className={styles.calculatorFlipInner}>
          {/* Лицевая сторона: калькулятор */}
          <div className={styles.calculatorFront}>
            <button
              type="button"
              className={styles.calculatorHeader}
              onClick={() => setCalculatorOpen((o) => !o)}
              aria-expanded={calculatorOpen}
              aria-label={calculatorOpen ? "Свернуть калькулятор" : "Развернуть калькулятор"}
            >
              <h4 className={styles.calculatorTitle}>Рассчитать поездку</h4>
              <MdKeyboardArrowDown
                size={20}
                className={`${styles.calculatorChevron} ${calculatorOpen ? "" : styles.calculatorChevronClosed}`}
                aria-hidden
              />
            </button>

            <div
              className={`${styles.calcBody} ${calculatorOpen ? styles.calcBodyOpen : ""}`}
            >
              <p className={styles.calcSubline}>
                Выберите нужное время
                {calcMode !== "minute" && (
                  <span className={styles.calcOverrun}>
                    Перерасход — {formatPrice(car.price_per_minute)}/минута
                  </span>
                )}
              </p>

              {calcMode === "hour" && (
                <div className={styles.timeSelector}>
                  <button type="button" className={styles.timeBtn} onClick={() => setHours((h) => Math.max(1, h - 1))}>
                    <MdRemove size={24} aria-hidden />
                  </button>
                  <div className={styles.timeValue}>
                    <span className={styles.timeNum}>{hours}</span>
                    <span className={styles.timeUnit}>{pluralHours(hours)}</span>
                  </div>
                  <button type="button" className={styles.timeBtn} onClick={() => setHours((h) => h + 1)}>
                    <MdAdd size={24} aria-hidden />
                  </button>
                </div>
              )}

              {calcMode === "minute" && (
                <div className={styles.minutePresets}>
                  {MINUTE_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`${styles.minutePreset} ${minutes === m ? styles.minutePresetActive : ""}`}
                      onClick={() => setMinutes(m)}
                    >
                      {m} мин
                    </button>
                  ))}
                </div>
              )}

              {calcMode === "day" && (
                <div className={styles.timeSelector}>
                  <button type="button" className={styles.timeBtn} onClick={() => setDays((d) => Math.max(1, d - 1))}>
                    <MdRemove size={24} aria-hidden />
                  </button>
                  <div className={styles.timeValue}>
                    <span className={styles.timeNum}>{days}</span>
                    <span className={styles.timeUnit}>{pluralDays(days)}</span>
                  </div>
                  <button type="button" className={styles.timeBtn} onClick={() => setDays((d) => d + 1)}>
                    <MdAdd size={24} aria-hidden />
                  </button>
                </div>
              )}

              <div className={styles.calcInfoLines}>
                <span className={styles.calcInfoLine}>
                  <MdLocalGasStation size={18} aria-hidden />
                  Стоимость заправки — {formatPrice(FUEL_PER_LITER)}/литр
                </span>
                <span className={styles.calcInfoLine}>
                  <MdAccessTime size={18} aria-hidden />
                  {FREE_WAITING_MIN} минут бесплатное ожидание
                </span>
              </div>

              <div className={styles.calcBreakdown}>
                <div className={styles.calcRow}>
                  <span>Расчет поездки</span>
                  <span className={styles.calcRowValue}>{formatPrice(tripCalculation)}</span>
                </div>
                <div className={styles.calcRow}>
                  <span>Депозит</span>
                  <span className={styles.calcRowValue}>{formatPrice(DEPOSIT)}</span>
                </div>
                <div className={styles.calcRow}>
                  <span>Открытие двери</span>
                  <span className={styles.calcRowValue}>{formatPrice(car.open_price)}</span>
                </div>
              </div>

              <div className={styles.calcTotal}>
                <span>Итого</span>
                <span className={styles.calcTotalValue}>{formatPrice(total)}</span>
              </div>

              <p className={styles.calcNote}>
                <MdInfoOutline size={16} aria-hidden />
                Стоимость за открытие двери {formatPrice(car.open_price)}, включено в стоимость
              </p>

              <button type="button" className={styles.calcWalletBtn}>
                Пополнить кошелёк
              </button>

              <button
                type="button"
                className={styles.calculatorHowItWorks}
                onClick={() => setIsFlipped(true)}
                aria-label="Как это работает?"
              >
                <MdHelpOutline size={20} className={styles.calculatorHowItWorksIcon} aria-hidden />
                <span className={styles.calculatorHowItWorksText}>Как это работает?</span>
              </button>
            </div>
          </div>

          {/* Оборотная сторона: информация о депозите */}
          <div className={styles.calculatorBack}>
            <h4 className={styles.depositTitle}>Депозит не требуется</h4>
            <div className={styles.depositContent}>
              <p className={styles.depositIntro}>
                Однако для начала поездки на вашем балансе должна быть сумма не менее:
              </p>
              {tariff === "minute" ? (
                <div className={styles.depositBullets}>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>1</span>
                    <span>
                      Двум часам аренды в минутном тарифе (Списание средств за аренду производится с
                      баланса в зависимости от фактического времени использования автомобиля)
                    </span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>2</span>
                    <span>Сумма «старта поездки»</span>
                  </div>
                </div>
              ) : (
                <div className={styles.depositBullets}>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>1</span>
                    <span>Выбранному вами тарифу</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>2</span>
                    <span>
                      Сумма «старта поездки»
                      {tariff === "hour" ? " (для минутного и часового тарифа)" : " (для суточного тарифа)"}
                    </span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>3</span>
                    <span>Резерв суммы на 20л топлива</span>
                  </div>
                  <div className={styles.depositBullet}>
                    <span className={styles.depositBulletNum}>4</span>
                    <span>
                      Резерв суммы на дополнительные {tariff === "hour" ? "60мин" : "1 день"} аренды авто
                    </span>
                  </div>
                </div>
              )}
              <div className={styles.depositFooter}>
                <MdCreditCard size={18} className={styles.depositFooterIcon} aria-hidden />
                <span>
                  Остаток от ранее пополненной суммы сохраняется на вашем балансе после завершения аренды
                  в указанный вами срок.
                </span>
              </div>
            </div>
            <button
              type="button"
              className={styles.calculatorBackBtn}
              onClick={() => setIsFlipped(false)}
              aria-label="Вернуться к калькулятору"
            >
              <MdChevronLeft size={20} className={styles.calculatorBackBtnIcon} aria-hidden />
              <span className={styles.calculatorBackBtnText}>Вернуться к калькулятору</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Fullscreen Photo Viewer ─────────────────────────────────────
function FullscreenPhotoViewer({
  urls,
  initialIndex,
  onClose,
}: {
  urls: string[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(initialIndex);
  const currentUrl = urls[idx] ?? urls[0];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + urls.length) % urls.length);
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % urls.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, urls.length]);

  const prev = () => setIdx((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIdx((i) => (i + 1) % urls.length);

  return (
    <div
      className={styles.fullscreenPhotoViewer}
      role="dialog"
      aria-modal="true"
      aria-label="Фото на весь экран"
      onClick={onClose}
    >
      <button
        type="button"
        className={styles.fullscreenPhotoViewerClose}
        onClick={onClose}
        aria-label="Закрыть"
      >
        <MdClose size={24} aria-hidden />
      </button>
      <div
        className={styles.fullscreenPhotoViewerImgWrap}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={currentUrl}
          alt=""
          className={styles.fullscreenPhotoViewerImg}
          draggable={false}
        />
      </div>
      {urls.length > 1 && (
        <>
          <button
            type="button"
            className={`${styles.fullscreenPhotoViewerBtn} ${styles.fullscreenPhotoViewerBtnLeft}`}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Предыдущее фото"
          >
            <MdChevronLeft size={28} aria-hidden />
          </button>
          <button
            type="button"
            className={`${styles.fullscreenPhotoViewerBtn} ${styles.fullscreenPhotoViewerBtnRight}`}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Следующее фото"
          >
            <MdChevronRight size={28} aria-hidden />
          </button>
          <div className={styles.fullscreenPhotoViewerDots}>
            {urls.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.fullscreenPhotoViewerDot} ${i === idx ? styles.fullscreenPhotoViewerDotActive : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx(i);
                }}
                aria-label={`Фото ${i + 1}`}
                aria-current={i === idx ? "true" : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Photo Slider ───────────────────────────────────────────────
function PhotoSlider({ photos, name }: { photos: string[]; name: string }) {
  const [idx, setIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState<{ urls: string[]; index: number } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const urls = useMemo(
    () => photos.map((p) => getImageUrl(p)).filter(Boolean) as string[],
    [photos]
  );

  // Scroll to current slide
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[idx] as HTMLElement | undefined;
    if (slide) {
      slide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [idx]);

  if (urls.length === 0) return null;

  const prev = () => setIdx((i) => (i - 1 + urls.length) % urls.length);
  const next = () => setIdx((i) => (i + 1) % urls.length);

  return (
    <>
      <div className={styles.slider}>
        <div className={styles.sliderTrack} ref={trackRef}>
          {urls.map((url, i) => (
            <button
              key={i}
              type="button"
              className={styles.sliderSlide}
              onClick={() => setFullscreen({ urls, index: i })}
              aria-label={`Открыть фото ${i + 1} на весь экран`}
            >
              <img
                src={url}
                alt={`${name} ${i + 1}`}
                className={styles.sliderImg}
                draggable={false}
              />
            </button>
          ))}
        </div>
        {urls.length > 1 && (
          <>
            <button type="button" className={`${styles.sliderBtn} ${styles.sliderBtnLeft}`} onClick={prev} aria-label="Предыдущее фото">
              <MdChevronLeft size={24} aria-hidden />
            </button>
            <button type="button" className={`${styles.sliderBtn} ${styles.sliderBtnRight}`} onClick={next} aria-label="Следующее фото">
              <MdChevronRight size={24} aria-hidden />
            </button>
            <div className={styles.sliderDots}>
              {urls.map((_, i) => (
                <span key={i} className={`${styles.sliderDot} ${i === idx ? styles.sliderDotActive : ""}`} />
              ))}
            </div>
          </>
        )}
      </div>
      {fullscreen && (
        <FullscreenPhotoViewer
          urls={fullscreen.urls}
          initialIndex={fullscreen.index}
          onClose={() => setFullscreen(null)}
        />
      )}
    </>
  );
}

// ─── Bottom Sheet ───────────────────────────────────────────────
function CarBottomSheet({
  car,
  onClose,
  expanded,
  onExpandToggle,
}: {
  car: Car;
  onClose: () => void;
  expanded: boolean;
  onExpandToggle: () => void;
}) {
  const [tariff, setTariff] = useState<TariffType>("minute");
  const [totalPrice, setTotalPrice] = useState(0);

  const handleTotalChange = useCallback((t: number) => setTotalPrice(t), []);

  const handleTariffClick = useCallback(
    (t: TariffType) => {
      setTariff(t);
      if (!expanded) onExpandToggle();
    },
    [expanded, onExpandToggle]
  );

  const tariffPrice: Record<TariffType, number> = {
    minute: car.price_per_minute,
    hour: car.price_per_hour,
    day: car.price_per_day,
  };

  return (
    <div
      className={`${styles.bottomSheet} ${expanded ? styles.bottomSheetExpanded : ""}`}
    >
      <div className={styles.bottomSheetTop}>
        <button
          type="button"
          className={styles.sheetExpandBtn}
          onClick={onExpandToggle}
          aria-label={expanded ? "Свернуть" : "Развернуть"}
        >
          {expanded ? (
            <MdKeyboardArrowDown size={28} aria-hidden />
          ) : (
            <MdKeyboardArrowUp size={28} aria-hidden />
          )}
        </button>
        <button
          type="button"
          className={styles.bottomSheetClose}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <MdClose size={24} aria-hidden />
        </button>
      </div>

      <div className={styles.bottomSheetContent}>
        {car.photos && car.photos.length > 0 && (
          <PhotoSlider photos={car.photos} name={car.name} />
        )}

        <div className={styles.sheetStickyHeader}>
          <div className={styles.sheetHeader}>
            <h3 className={styles.sheetCarName}>{car.name}</h3>
            <div className={styles.sheetHeaderRight}>
              {car.fuel_level != null && (
                <span className={styles.fuelBadge}>
                  {car.body_type === "ELECTRIC" ? (
                    <MdBatteryChargingFull size={16} aria-hidden />
                  ) : (
                    <MdLocalGasStation size={16} aria-hidden />
                  )}
                  {Math.round(car.fuel_level)}%
                </span>
              )}
              <span className={styles.plateBadge}>{car.plate_number}</span>
            </div>
          </div>

          
        </div>
        <div className={styles.tariffSelector}>
            {(["minute", "hour", "day"] as TariffType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`${styles.tariffTab} ${tariff === t ? styles.tariffTabActive : ""}`}
                onClick={() => handleTariffClick(t)}
              >
                <span className={styles.tariffTabLabel}>{TARIFF_LABELS[t]}</span>
                <span className={styles.tariffTabPrice}>{formatPrice(tariffPrice[t])}</span>
              </button>
            ))}
          </div>
        <TripCalculator car={car} activeTariff={tariff} onTotalChange={handleTotalChange} forceOpen={expanded} />

        {/* Точка авто + Заказать доставку */}
        <div className={styles.actionLinks}>
          <a
            className={styles.actionLink}
            href={`https://2gis.kz/almaty/geo/${car.longitude},${car.latitude}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MdLocationOn size={22} className={styles.actionLinkIcon} aria-hidden />
            <span className={styles.actionLinkText}>Точка авто</span>
            <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
          </a>
          <div className={styles.actionLinkDivider} />
          <button type="button" className={styles.actionLink}>
            <MdLocalShipping size={22} className={styles.actionLinkIcon} aria-hidden />
            <span className={styles.actionLinkText}>Заказать доставку машины</span>
            <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
          </button>
        </div>

        <div className={styles.sheetDetails}>
          {car.drive_type != null && DRIVE_TYPE_LABELS[car.drive_type] && (
            <div className={styles.detailCard}>
              <MdDirectionsCar size={28} className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Привод</span>
              <span className={styles.detailCardValue}>{DRIVE_TYPE_LABELS[car.drive_type]}</span>
            </div>
          )}
          {car.transmission_type && (
            <div className={styles.detailCard}>
              <MdSettings size={28} className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Коробка</span>
              <span className={styles.detailCardValue}>
                {TRANSMISSION_LABELS[car.transmission_type] ?? car.transmission_type}
              </span>
            </div>
          )}
          {(car.engine_volume != null || car.body_type === "ELECTRIC") && (
            <div className={styles.detailCard}>
              <MdBuild size={28} className={styles.detailCardIcon} aria-hidden />
              <span className={styles.detailCardTitle}>Двигатель</span>
              <span className={styles.detailCardValue}>
                {car.body_type === "ELECTRIC"
                  ? "Электро"
                  : `Бензин, ${car.engine_volume} л`}
              </span>
            </div>
          )}
        </div>

        {/* ─── Что включено в тариф (только часовой и суточный) ─── */}
        {(tariff === "hour" || tariff === "day") && (
          <div className={styles.tariffIncludedBlock}>
            <div className={styles.tariffIncludedHeader}>
              <MdCheckCircle size={24} className={styles.tariffIncludedIcon} aria-hidden />
              <div>
                <h4 className={styles.tariffIncludedTitle}>Что включено в тариф</h4>
                <p className={styles.tariffIncludedSubtitle}>
                  Все необходимое для комфортной поездки уже включено в стоимость
                </p>
              </div>
            </div>
            <div className={styles.tariffIncludedList}>
              <div className={styles.tariffIncludedRow}>
                <MdAccessTime size={22} className={styles.tariffIncludedRowIcon} aria-hidden />
                <span>
                  Минимальное время аренды: {tariff === "hour" ? "1 час" : "1 день"}
                </span>
              </div>
              <div className={styles.tariffIncludedRow}>
                <MdLocalGasStation size={22} className={styles.tariffIncludedRowIcon} aria-hidden />
                <span>
                  Бензин не включен в стоимость. Приложение автоматически списывает сумму с
                  баланса за потраченное топливо во время поездки
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ─── Info Sections ─── */}
        <div className={styles.infoSections}>
          {/* Требования для аренды */}
          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>Требования для аренды</h5>
            <div className={styles.infoList}>
              <div className={styles.infoRow}>
                <MdBadge size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Действующий паспорт и водительское удостоверение</span>
              </div>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdAccountBalanceWallet size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Депозит зависит от класса автомобиля</span>
              </div>
            </div>
          </div>

          {/* Страховка */}
          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>Страховка</h5>
            <div className={styles.insuranceTags}>
              <span className={styles.insuranceTag}>
                <MdVerified size={18} aria-hidden />
                ОГПО включены
              </span>
              <span className={styles.insuranceTag}>
                <MdVerified size={18} aria-hidden />
                Помощь на дороге
              </span>
            </div>
          </div>

          {/* Дополнительные услуги */}
          <div className={styles.infoBlock}>
            <h5 className={styles.infoBlockTitle}>Дополнительные услуги</h5>
            <div className={styles.infoList}>
              <a
                href="tel:+77027227583"
                className={styles.infoRow}
              >
                <MdPhone size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Техническое поддержка - 24/7</span>
                <MdChevronRight size={22} className={styles.actionLinkArrow} aria-hidden />
              </a>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdLocalGasStation size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Заправка за наш счет при случаи, если ваш тариф поминутный</span>
              </div>
              <div className={styles.infoRowDivider} />
              <div className={styles.infoRow}>
                <MdLocalParking size={22} className={styles.infoRowIcon} aria-hidden />
                <span>Парковка в специальных местах</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.sheetButtonWrap}>
          <button className={styles.sheetButton}>
            Забронировать · {formatPrice(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Map Page ──────────────────────────────────────────────
export function ClientMapPage() {
  const dispatch = useAppDispatch();
  const selectedCar = useAppSelector(selectSelectedCar);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Filter only free cars with valid coordinates
  const validCars = useMemo(
    () => MOCK_CARS.filter((c) => c.latitude != null && c.longitude != null && c.status === CarStatus.FREE),
    []
  );

  // Camera state
  const [cameraProps, setCameraProps] = useState<MapCameraProps>({
    center: { lat: 43.222, lng: 76.8512 },
    zoom: ZOOM.DEFAULT,
  });

  const handleCameraChanged = useCallback(
    (e: MapCameraChangedEvent) => {
      const { center, zoom, heading, tilt } = e.detail;
      setCameraProps({ center, zoom, heading, tilt });
    },
    []
  );

  const handleCarClick = useCallback(
    (car: Car) => {
      dispatch(setSelectedCar(car));
      if (car.latitude != null && car.longitude != null) {
        setCameraProps({
          center: { lat: car.latitude, lng: car.longitude },
          zoom: ZOOM.CAR_FOCUS,
        });
      }
    },
    [dispatch]
  );

  const handleCloseSheet = useCallback(() => {
    dispatch(setSelectedCar(null));
  }, [dispatch]);

  const [sheetExpanded, setSheetExpanded] = useState(false);
  const handleExpandToggle = useCallback(() => {
    setSheetExpanded((prev) => !prev);
  }, []);

  // Reset expanded when sheet closes
  useEffect(() => {
    if (!selectedCar) setSheetExpanded(false);
  }, [selectedCar]);

  const apiKey = isMounted
    ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
    : "";

  if (!isMounted) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div className={styles.loading}>
        <p>Google Maps API Key not found</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <APIProvider apiKey={apiKey} libraries={["marker", "places"]}>
        <div className={styles.mapWrapper}>
          <Map
            {...cameraProps}
            mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID"}
            onCameraChanged={handleCameraChanged}
            gestureHandling="greedy"
            disableDefaultUI
            clickableIcons={false}
            minZoom={ZOOM.MIN}
            maxZoom={ZOOM.MAX}
            restriction={{
              latLngBounds: { north: 44, south: 42, east: 79, west: 75 },
              strictBounds: true,
            }}
            style={{ width: "100%", height: "100%" }}
          >
            <ServiceZonePolygon />
            {validCars.map((car) => (
              <CarMarker
                key={car.id}
                car={car}
                isSelected={selectedCar?.id === car.id}
                onClick={handleCarClick}
              />
            ))}
          </Map>
          {selectedCar && (
            <button
              type="button"
              className={styles.mapClickOverlay}
              onClick={handleCloseSheet}
              aria-label="Закрыть панель"
            />
          )}
        </div>
      </APIProvider>

      {/* Zoom controls */}
      <div className={styles.zoomControls} role="group" aria-label="Масштаб карты">
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={() =>
            setCameraProps((p) => ({
              ...p,
              zoom: Math.min((p.zoom || ZOOM.DEFAULT) + 1, ZOOM.MAX),
            }))
          }
          aria-label="Приблизить"
        >
          <MdAdd size={20} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={() =>
            setCameraProps((p) => ({
              ...p,
              zoom: Math.max((p.zoom || ZOOM.DEFAULT) - 1, ZOOM.MIN),
            }))
          }
          aria-label="Отдалить"
        >
          <MdRemove size={20} aria-hidden />
        </button>
      </div>

      {/* Bottom Sheet */}
      {selectedCar && (
        <CarBottomSheet
          car={selectedCar}
          onClose={handleCloseSheet}
          expanded={sheetExpanded}
          onExpandToggle={handleExpandToggle}
        />
      )}
    </div>
  );
}
