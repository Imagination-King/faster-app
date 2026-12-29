import type { Entries } from "./entryStorage";

export type RangeSelectionPart = "start" | "end";

export type DateRangeSelection = {
  startDate: string;
  endDate: string;
  nextSelection: RangeSelectionPart | null;
};

export function filterEntriesByDateRange(
  entries: Entries,
  startDate: string,
  endDate: string,
  excludedDates: readonly string[] = [],
): Entries {
  if (!startDate || !endDate) return {};

  const start = startDate < endDate ? startDate : endDate;
  const end = startDate < endDate ? endDate : startDate;
  const excluded = new Set(excludedDates);
  const filtered: Entries = {};
  for (const [date, entry] of Object.entries(entries)) {
    if (date >= start && date <= end && !excluded.has(date)) {
      filtered[date] = entry;
    }
  }
  return filtered;
}

export function isRangeBoundaryDate(
  date: string,
  rangeEntryDates: string[],
): boolean {
  if (rangeEntryDates.length === 0) return false;
  return (
    date === rangeEntryDates[0] ||
    date === rangeEntryDates[rangeEntryDates.length - 1]
  );
}

export function selectRangeDate(
  startDate: string,
  endDate: string,
  selecting: RangeSelectionPart,
  selectedDate: string,
): DateRangeSelection {
  if (selecting === "start") {
    if (endDate && selectedDate > endDate) {
      return {
        startDate: endDate,
        endDate: selectedDate,
        nextSelection: null,
      };
    }
    return {
      startDate: selectedDate,
      endDate,
      nextSelection: endDate ? null : "end",
    };
  }

  if (startDate && selectedDate < startDate) {
    return {
      startDate: selectedDate,
      endDate: startDate,
      nextSelection: null,
    };
  }

  return {
    startDate: startDate || selectedDate,
    endDate: selectedDate,
    nextSelection: null,
  };
}
