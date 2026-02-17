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
