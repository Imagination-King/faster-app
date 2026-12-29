import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import type { StoredEntry } from "../types/entry";
import { formatDate } from "./dateFormatting";
import { createEntryPdfHtml } from "./entryPdf";
import { createEntryPdfFilename } from "./exportFilenames";

export async function shareEntryPdf(
  date: string,
  entry: StoredEntry,
  displayName: string,
): Promise<void> {
  const filename = createEntryPdfFilename(displayName, date);
  const html = createEntryPdfHtml(
    date,
    entry,
    filename.replace(/\.pdf$/i, ""),
  );

  if (Platform.OS === "web") {
    await Print.printAsync({ html });
    return;
  }

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("PDF sharing is not available on this device.");
  }

  const { uri } = await Print.printToFileAsync({ html });
  const cacheDirectory = FileSystem.cacheDirectory;
  if (!cacheDirectory) {
    throw new Error("The device file cache is unavailable.");
  }

  const outputDirectory = `${cacheDirectory}shared-pdf-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}/`;
  await FileSystem.makeDirectoryAsync(outputDirectory);
  const namedPdfUri = `${outputDirectory}${filename}`;
  await FileSystem.moveAsync({ from: uri, to: namedPdfUri });
  await Sharing.shareAsync(namedPdfUri, {
    dialogTitle: `Share entry for ${formatDate(date)}`,
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
  });
}
