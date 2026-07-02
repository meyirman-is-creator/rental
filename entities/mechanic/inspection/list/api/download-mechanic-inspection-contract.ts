import {
  inspectionContractLocalFile,
  mechanicTermsDocUrl,
} from "@/features/mechanic/terms/shared/model/types";

/**
 * Скачивает HTML договора из локального `public/docs/html/` (без похода
 * на бэк, без Bearer). Маппинг `contract_type → file` — в
 * `INSPECTION_CONTRACT_LOCAL_FILES`. Имя скачанного файла собираем сами
 * (сервер `Content-Disposition` для статики не отдаёт).
 */
export async function downloadMechanicInspectionContract(
  inspectionId: string,
  contractType: string,
): Promise<void> {
  const file = inspectionContractLocalFile(contractType);
  if (!file) throw new Error(`unknown contract_type: ${contractType}`);

  const url = mechanicTermsDocUrl(file);
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "text/html" },
    cache: "no-cache",
  });
  if (!res.ok) throw new Error(String(res.status));
  const blob = await res.blob();

  const filename = `${contractType}_${inspectionId}.html`;

  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  }
}
