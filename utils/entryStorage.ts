import AsyncStorage from "@react-native-async-storage/async-storage";
import { StoredEntry } from "../types/entry";

const STORAGE_KEY = "entries";
export type Entries = Record<string, StoredEntry>;

export async function getEntries(): Promise<Entries> {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Entries) : {};
}

export async function getEntry(date: string): Promise<StoredEntry | undefined> {
    const entries = await getEntries();
    return entries[date];
}

export async function saveEntry(
    date: string,
    entry: StoredEntry,
): Promise<void> {
    const entries = await getEntries();
    entries[date] = entry;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export async function importEntries(
    importedEntries: Entries,
    replaceMatchingDates: boolean,
): Promise<{ added: number; replaced: number; skipped: number }> {
    const entries = await getEntries();
    let added = 0;
    let replaced = 0;
    let skipped = 0;

    for (const [date, entry] of Object.entries(importedEntries)) {
        if (Object.prototype.hasOwnProperty.call(entries, date)) {
            if (replaceMatchingDates) {
                entries[date] = entry;
                replaced += 1;
            } else {
                skipped += 1;
            }
        } else {
            entries[date] = entry;
            added += 1;
        }
    }

    if (added > 0 || replaced > 0) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    return { added, replaced, skipped };
}