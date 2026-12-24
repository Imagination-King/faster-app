import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";
import {
  prepareEntryMigration,
  type EntryMigrationPlan,
} from "./entryMigration";

const ENTRIES_STORAGE_KEY = "entries";
const CONFLICTS_FILE_NAME = "merge_conflicts.json";
const CONFLICT_REPORT_STORAGE_KEY = "entryMigrationConflictReport";

export async function inspectEntryMigration(): Promise<EntryMigrationPlan | null> {
  const source = await AsyncStorage.getItem(ENTRIES_STORAGE_KEY);
  return prepareEntryMigration(source);
}

export async function applyEntryMigration(
  plan: EntryMigrationPlan,
): Promise<boolean> {
  const current = await AsyncStorage.getItem(ENTRIES_STORAGE_KEY);
  if (current !== plan.source) {
    throw new Error(
      "Saved entries changed during migration review. Check the data again and retry.",
    );
  }

  const hasConflicts = plan.conflicts.length > 0;
  if (hasConflicts) {
    await writeConflictReport(`${JSON.stringify(plan.conflicts, null, 2)}\n`);
  }

  await AsyncStorage.setItem(ENTRIES_STORAGE_KEY, plan.migrated);
  return hasConflicts;
}

export async function getEntryMigrationConflictReport(): Promise<string | null> {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(CONFLICT_REPORT_STORAGE_KEY);
  }

  const documentDirectory = FileSystem.documentDirectory;
  if (!documentDirectory) {
    throw new Error("The app document directory is unavailable.");
  }

  const fileUri = `${documentDirectory}${CONFLICTS_FILE_NAME}`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  return fileInfo.exists ? FileSystem.readAsStringAsync(fileUri) : null;
}

async function writeConflictReport(contents: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(CONFLICT_REPORT_STORAGE_KEY, contents);
    return;
  }

  const documentDirectory = FileSystem.documentDirectory;
  if (!documentDirectory) {
    throw new Error("The app document directory is unavailable.");
  }

  const fileUri = `${documentDirectory}${CONFLICTS_FILE_NAME}`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  if (fileInfo.exists) {
    if ((await FileSystem.readAsStringAsync(fileUri)) === contents) {
      return;
    }
    throw new Error(
      `${CONFLICTS_FILE_NAME} already exists and contains a different report. Move it before retrying the migration.`,
    );
  }

  await FileSystem.writeAsStringAsync(fileUri, contents);
}
