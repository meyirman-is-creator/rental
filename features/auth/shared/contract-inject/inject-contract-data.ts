/**
 * Injects user data into contract HTML by replacing placeholders
 * like ${full_name}, ${login}, ${client_id}, ${digital_signature}.
 * Used for main_contract.html and any other docs that use these placeholders.
 */

const FALLBACK = "данные не указаны";

function formatValue(value: string | null | undefined, fallback: string = FALLBACK): string {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  return String(value).trim();
}

export interface ContractInjectData {
  full_name: string;
  login: string;
  client_id: string;
  digital_signature: string;
}

/**
 * Replaces all contract placeholders in HTML with the provided data.
 * Placeholders: ${full_name}, ${login}, ${client_id}, ${client_uuid}, ${digital_signature}.
 */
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
    .replace(/\$\{login\}/g, login)
    .replace(/\$\{client_id\}/g, client_id)
    .replace(/\$\{client_uuid\}/g, client_id)
    .replace(/\$\{digital_signature\}/g, digital_signature);
}
