// Public-key и режим Forte BeGateway. Прод-ключ выдаётся в личном кабинете
// банка; до его появления используется тестовый ключ из документации Forte.
const FORTE_TEST_PUBLIC_KEY =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAvIeU9CjZ/6cedPKYw3DnUljSdA3Qx75ysisIDTzMxaPNFBN9WuRhPq6TBAoibwclVZuQ5CLWSj4SOY3ifUtzF22DCUUt+XoceVS0dl9HG7HfVOxv+tD/zzP86N+yyjNiJl7sY48TcNzjSoqdQGIL+YAqGJpi3x+5UuXQI1x3XbGTpzhe20BPHMMx4Jpr8T04v0R+KabNTDrPUVBvCEFafXEW5hVoDVb27QfdKyrR2kwfMmaIVl/IcS6GXArWX9EMwmTqMUtNQBeI+VJSokmsZbVAhz5Zypr59vs2GjoPQYa3owJNBKFqV3tGLG5DFNv/Qeb8Kr+f7qWMiAnvGp4jhQIDAQAB";

const FORTE_PROD_PUBLIC_KEY =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAvH5smH8pcWLou9w5W4qXns8SHt+8JB8xPCshtuo5HG5poR1EhncWep8P4Q3euPy7ez1bNYVKRTrJsgWFMGI7uyhTggcoG7EpDKydIVYZoYC1qNtPNx4+yFvIFWnkat1iXh5hoOdDQx6ZLD6a3/qq/dxOp5y8mmwjANufT7+MZhNk7bE0m33JVJ2I5aYn/1Tx64VbKKNVT/uvNY8gH/SvGS9ErTzTi8ypTPunKjZMlg2pXEfVgn2+6NYKFIN02uhHoYd5nQUZA/YwF+u36rVjViGE0kVcQWvqd/k4Tm3UQdXiQOahmKUm6X2cNGqkVmJZjt0nJH1qgk1S7xxk9aTv+QIDAQAB";

export const FORTE_BEGATEWAY_SDK_URL =
  "https://js.bepaid.by/widget/be_gateway.js";

export const FORTE_CHECKOUT_URL = "https://securepayments.fortebank.com";

export function isForteProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function getFortePublicKey(): string {
  return isForteProduction() ? FORTE_PROD_PUBLIC_KEY : FORTE_TEST_PUBLIC_KEY;
}

export function isForteTestMode(): boolean {
  return !isForteProduction();
}

// Forte принимает amount в минимальных единицах (тиын для KZT). 1 ₸ = 100 тиын.
export function convertToMinorUnits(amount: number, currency = "KZT"): number {
  if (currency === "KZT") return Math.round(amount * 100);
  return amount;
}

export const FORTE_LIMITS = {
  min: 100,
  max: 500_000,
} as const;
