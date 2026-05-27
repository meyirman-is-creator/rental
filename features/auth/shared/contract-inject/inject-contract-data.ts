/**
 * Injects user and rental data into contract HTML by replacing placeholders.
 * Mirrors the substitution logic used by azv-webview's RentalContractViewer
 * so all contracts (incl. acceptance_certificate.html) render identically.
 */

const FALLBACK = "данные не указаны";

function formatValue(value: string | null | undefined, fallback: string = FALLBACK): string {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  return String(value).trim();
}

function formatYear(year: number | string | null | undefined): string {
  if (year === null || year === undefined || year === "") return "________________";
  return String(year);
}

function formatVIN(vin: string | null | undefined): string {
  return vin ? String(vin) : "_______________";
}

function formatColor(color: string | null | undefined): string {
  return color ? String(color) : "________________";
}

function formatCarUUID(uuid: string | null | undefined): string {
  return uuid ? String(uuid) : "_______________";
}

function formatCarValue(value: string | number | null | undefined): string {
  return value ? String(value) : "___________________";
}

function translateBodyType(bodyType: string | null | undefined): string {
  if (!bodyType) return "___________________";
  const map: Record<string, string> = {
    SEDAN: "Седан",
    SUV: "Внедорожник",
    CROSSOVER: "Кроссовер",
    COUPE: "Купе",
    HATCHBACK: "Хэтчбек",
    CONVERTIBLE: "Кабриолет",
    WAGON: "Универсал",
    MINIBUS: "Микроавтобус",
    ELECTRIC: "Электромобиль",
  };
  return map[bodyType.toUpperCase()] || bodyType;
}

function formatDate(): string {
  return new Date().toLocaleDateString("ru-RU");
}

export interface ContractInjectData {
  full_name: string;
  login: string;
  client_id: string;
  digital_signature: string;
  first_name?: string;
  last_name?: string;
  rental_id?: string;
  car_name?: string;
  plate_number?: string;
  car_uuid?: string;
  car_year?: number | string;
  body_type?: string;
  vin?: string | null;
  color?: string | null;
}

/**
 * Adds mobile-friendly viewport and styles to HTML when not present.
 * Improves rendering on iOS/Android (as in azv-webview).
 */
export function enhanceHtmlForMobile(html: string): string {
  if (html.includes("viewport") && html.includes("webkit-overflow-scrolling")) {
    return html;
  }
  const viewportMeta =
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes, viewport-fit=cover">';
  const mobileStyles = `
    <style>
      * { box-sizing: border-box; }
      html, body { margin: 0; padding: 0; width: 100%; overflow-x: hidden; overflow-y: auto; -webkit-overflow-scrolling: touch; }

      img { max-width: 100%; height: auto; }
      @supports (-webkit-touch-callout: none) {
        body { -webkit-text-size-adjust: 100%; -webkit-font-smoothing: antialiased; }
      }
    </style>`;
  if (!html.includes("viewport")) {
    html = html.replace("<head>", `<head>\n      ${viewportMeta}`);
  }
  if (!html.includes("webkit-overflow-scrolling")) {
    html = html.replace("</head>", `${mobileStyles}\n    </head>`);
  }
  return html;
}

export function injectContractData(html: string, data: ContractInjectData): string {
  const full_name = formatValue(data.full_name);
  const login = formatValue(data.login);
  const client_id = formatValue(data.client_id);
  const digital_signature = formatValue(data.digital_signature);

  return html
    .replace(/\$\{full_name\}/g, full_name)
    .replace(/\$\{user\.first_name\}/g, formatCarValue(data.first_name))
    .replace(/\$\{user\.last_name\}/g, formatCarValue(data.last_name))
    .replace(/\$\{login\}/g, login)
    .replace(/\$\{client_id\}/g, client_id)
    .replace(/\$\{client_uuid\}/g, client_id)
    .replace(/\$\{digital_signature\}/g, digital_signature)
    .replace(/\$\{rental_id\}/g, formatCarValue(data.rental_id))
    .replace(/\$\{rent_uuid\}/g, formatCarValue(data.rental_id))
    .replace(/\$\{rent_id\}/g, formatCarValue(data.rental_id))
    .replace(/\$\{car_name\}/g, formatCarValue(data.car_name))
    .replace(/\$\{plate_number\}/g, formatCarValue(data.plate_number))
    .replace(/\$\{car_uuid\}/g, formatCarValue(data.car_uuid))
    .replace(/\$\{car_year\}/g, formatYear(data.car_year))
    .replace(/\$\{body_type\}/g, translateBodyType(data.body_type))
    .replace(/\$\{vin\}/g, formatVIN(data.vin))
    .replace(/\$\{color\}/g, formatColor(data.color))
    .replace(/\$\{date\}/g, formatDate())
    .replace(/\{date\}/g, formatDate())
    .replace(/\{___car_name_____\}/g, formatCarValue(data.car_name))
    .replace(/\{____car_plate_number______\}/g, formatCarValue(data.plate_number))
    .replace(/\{_______car_id________\}/g, formatCarUUID(data.car_uuid))
    .replace(/\{_____car_year___________\}/g, formatYear(data.car_year))
    .replace(/\{______car_body_type_____________\}/g, translateBodyType(data.body_type))
    .replace(/\{______car_vin_________\}/g, formatVIN(data.vin))
    .replace(/\{________car_color_________\}/g, formatColor(data.color));
}
