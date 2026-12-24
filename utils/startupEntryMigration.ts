import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";
import {
  prepareEntryMigration,
  type EntryMigrationPlan,
} from "./entryMigration";

const ENTRIES_STORAGE_KEY = "entries";
const CONFLICTS_FILE_NAME = "merge_conflicts.json";

export async function inspectEntryMigration(): Promise<EntryMigrationPlan | null> {
  const source = await AsyncStorage.getItem(ENTRIES_STORAGE_KEY);
  return prepareEntryMigration(source);
}

export async function applyEntryMigration(
  plan: EntryMigrationPlan,
): Promise<string | null> {
  const current = await AsyncStorage.getItem(ENTRIES_STORAGE_KEY);
  if (current !== plan.source) {
    throw new Error(
      "Saved entries changed during migration review. Check the data again and retry.",
    );
  }

  let conflictsFileUri: string | null = null;
  if (plan.conflicts.length > 0) {
    conflictsFileUri = await writeConflictReport(
      `${JSON.stringify(plan.conflicts, null, 2)}\n`,
    );
  }

  await AsyncStorage.setItem(ENTRIES_STORAGE_KEY, plan.migrated);
  return conflictsFileUri;
}

async function writeConflictReport(contents: string): Promise<string> {
  if (Platform.OS === "web") {
    const blob = new Blob([contents], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = CONFLICTS_FILE_NAME;
    link.click();
    URL.revokeObjectURL(url);
    return CONFLICTS_FILE_NAME;
  }

  const documentDirectory = FileSystem.documentDirectory;
  if (!documentDirectory) {
    throw new Error("The app document directory is unavailable.");
  }

  const fileUri = `${documentDirectory}${CONFLICTS_FILE_NAME}`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  if (fileInfo.exists) {
    if ((await FileSystem.readAsStringAsync(fileUri)) === contents) {
      return fileUri;
    }
    throw new Error(
      `${CONFLICTS_FILE_NAME} already exists and contains a different report. Move it before retrying the migration.`,
    );
  }

  await FileSystem.writeAsStringAsync(fileUri, contents);
  return fileUri;
}
