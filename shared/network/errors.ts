export async function readFastApiError(res: Response): Promise<string> {
  let detail = res.statusText;
  try {
    const json = (await res.json()) as { detail?: unknown };
    const d = json.detail;
    if (typeof d === "string") detail = d;
    else if (Array.isArray(d))
      detail = d
        .map((x) => (typeof x === "string" ? x : JSON.stringify(x)))
        .join("; ");
    else if (d != null) detail = JSON.stringify(d);
  } catch {
    /* keep statusText */
  }
  return detail;
}
