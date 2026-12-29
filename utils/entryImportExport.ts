import { ORDER } from "../constants/levels";
import { levelBehaviors } from "../data/levelBehaviors";
import type { StoredEntry } from "../types/entry";
import type { Entries } from "./entryStorage";

const EXPORT_FORMAT = "faster-app-entries";
const EXPORT_VERSION = 1;
const behaviorIds = new Set(levelBehaviors.map(({ id }) => id));
const levels = new Set(ORDER);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLevelArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (level): level is string => typeof level === "string" && levels.has(level),
    )
  );
}

function isBehaviorIdArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (option): option is string =>
        typeof option === "string" && behaviorIds.has(option),
    )
  );
}

function isAnswerTuple(value: unknown): value is [string, string, string] {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((answer) => typeof answer === "string")
  );
}

function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function parseEntry(value: unknown, date: string): StoredEntry {
  if (
    !isRecord(value) ||
    !isLevelArray(value.levels) ||
    !isBehaviorIdArray(value.options) ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error(`The entry for ${date} has an invalid format.`);
  }

  let responses: StoredEntry["responses"];
  if (value.responses !== undefined) {
    if (!isRecord(value.responses)) {
      throw new Error(`The responses for ${date} have an invalid format.`);
    }

    responses = {};
    for (const [level, response] of Object.entries(value.responses)) {
      const selectedOptions = isRecord(response)
        ? response.selectedOptions
        : undefined;
      const answers = isRecord(response) ? response.answers : undefined;
      if (
        !levels.has(level) ||
        !isRecord(response) ||
        !isBehaviorIdArray(selectedOptions) ||
        !isAnswerTuple(answers)
      ) {
        throw new Error(`The ${level} response for ${date} has an invalid format.`);
      }

      responses[level] = {
        selectedOptions,
        answers,
      };
    }
  }

  return {
    levels: value.levels,
    options: value.options,
    ...(responses ? { responses } : {}),
    createdAt: value.createdAt,
  };
}

export function createEntriesExport(entries: Entries): string {
  return JSON.stringify(
    {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      entries,
    },
    null,
    2,
  );
}

export function parseEntriesImport(contents: string): Entries {
  let value: unknown;
  try {
    value = JSON.parse(contents);
  } catch {
    throw new Error("This file is not valid JSON.");
  }

  if (
    !isRecord(value) ||
    value.format !== EXPORT_FORMAT ||
    value.version !== EXPORT_VERSION ||
    !isRecord(value.entries)
  ) {
    throw new Error("This is not a supported FASTER entries export.");
  }

  const entries: Entries = {};
  for (const [date, entry] of Object.entries(value.entries)) {
    if (!isDateKey(date)) {
      throw new Error(`The entry date "${date}" is invalid.`);
    }
    entries[date] = parseEntry(entry, date);
  }

  if (Object.keys(entries).length === 0) {
    throw new Error("This file does not contain any entries.");
  }

  return entries;
}
