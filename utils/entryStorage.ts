import AsyncStorage from "@react-native-async-storage/async-storage";
import { StoredEntry } from "../types/entry";

const STORAGE_KEY = "entries";
type Entries = Record<string, StoredEntry>;

async function readEntries(): Promise<Entries> {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Entries) : {};
}

export async function getEntry(date: string): Promise<StoredEntry | undefined> {
    const entries = await readEntries();
    return entries[date];
}

export async function saveEntry(
    date: string,
    entry: StoredEntry,
): Promise<void> {
    const entries = await readEntries();
    entries[date] = entry;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}