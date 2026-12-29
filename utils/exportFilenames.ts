function filenameDisplayName(displayName: string): string {
  const safeName = displayName
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[._]+|[._ ]+$/g, "");

  return safeName || "user";
}

export function createJsonExportFilename(
  displayName: string,
  startDate: string,
  endDate: string,
): string {
  if (!startDate || !endDate) {
    throw new Error("Both dates are required to name an export.");
  }

  const [firstDate, lastDate] = [startDate, endDate].sort();
  const dateRange =
    firstDate === lastDate ? firstDate : `${firstDate}_to_${lastDate}`;

  return `faster_${filenameDisplayName(displayName)}_${dateRange}.json`;
}

export function createEntryPdfFilename(
  displayName: string,
  date: string,
): string {
  return `faster_${filenameDisplayName(displayName)}_${date}.pdf`;
}
