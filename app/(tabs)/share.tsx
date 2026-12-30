import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { EntryDetailView } from "../../components/EntryDetailView";
import { F_QUESTIONS } from "../../constants/faster-questions";
import { LEVEL_LABELS, ORDER } from "../../constants/levels";
import { levelBehaviors } from "../../data/levelBehaviors";
import { useSettings } from "../../hooks/useSettings";
import {
  filterEntriesByDateRange,
  isRangeBoundaryDate,
  selectRangeDate,
  type RangeSelectionPart,
} from "../../utils/dateRange";
import type { StoredEntry } from "../../types/entry";
import {
  createEntriesExport,
  parseEntriesImport,
} from "../../utils/entryImportExport";
import {
  getEntries,
  importEntries,
  type Entries,
} from "../../utils/entryStorage";
import { formatDate, getLocalISODate } from "../../utils/dateFormatting";
import { createJsonExportFilename } from "../../utils/exportFilenames";

type PeriodMarking = {
  startingDay: boolean;
  endingDay: boolean;
  color: string;
  textColor: string;
  marked?: boolean;
  dotColor?: string;
};

const behaviorById = new Map(levelBehaviors.map((behavior) => [behavior.id, behavior]));

function formatDateForList(date: string): string {
  const [year, month, day] = date.split("-");
  return `${month}/${day}/${year}`;
}

type PendingImport = {
  name: string;
  entries: Entries;
};

type SharedImport = {
  name: string;
  entries: Entries;
};

function EntryPreview({
  date,
  entry,
  conflicts,
  theme,
}: {
  date: string;
  entry: StoredEntry;
  conflicts: boolean;
  theme: ReturnType<typeof useSettings>["theme"];
}) {
  return (
    <View style={[styles.entryCard, { borderColor: theme.border }]}>
      <Text style={[styles.entryDate, { color: theme.text }]}>
        {formatDate(date)}
      </Text>
      {conflicts ? (
        <Text style={styles.conflictNotice}>Already in your calendar</Text>
      ) : null}
      {ORDER.map((level) => {
        const behaviors = entry.options.flatMap((id) => {
          const behavior = behaviorById.get(id);
          return behavior?.level === level ? [behavior] : [];
        });
        const response = entry.responses?.[level];
        const hasAnswer = response?.answers.some((answer) => answer.trim());
        if (behaviors.length === 0 && !response?.selectedOptions.length && !hasAnswer) {
          return null;
        }

        return (
          <View key={level} style={styles.levelSection}>
            <Text style={[styles.levelTitle, { color: theme.text }]}>
              {LEVEL_LABELS[level]}
            </Text>
            {behaviors.map((behavior) => (
              <Text key={behavior.id} style={[styles.detail, { color: theme.secondaryText }]}>
                • {behavior.label}
              </Text>
            ))}
            {response?.selectedOptions.map((id) => {
              const behavior = behaviorById.get(id);
              return behavior ? (
                <Text key={id} style={[styles.detail, { color: theme.secondaryText }]}>
                  Most powerful: {behavior.label}
                </Text>
              ) : null;
            })}
            {response?.answers.map((answer, index) =>
              answer.trim() ? (
                <View key={index} style={styles.answer}>
                  <Text style={[styles.question, { color: theme.text }]}>
                    {F_QUESTIONS[index]}
                  </Text>
                  <Text style={[styles.detail, { color: theme.secondaryText }]}>
                    {answer}
                  </Text>
                </View>
              ) : null,
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function SharePage() {
  const { settings, theme } = useSettings();
  const [entries, setEntries] = useState<Entries>({});
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const [excludedDates, setExcludedDates] = useState<string[]>([]);
  const [rangeSelection, setRangeSelection] =
    useState<RangeSelectionPart | null>(null);
  const [calendarTargetMonth, setCalendarTargetMonth] = useState(getLocalISODate);
  const [calendarInstance, setCalendarInstance] = useState(0);
  const [rangeEditorVisible, setRangeEditorVisible] = useState(false);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [sharedImport, setSharedImport] = useState<SharedImport | null>(null);
  const [selectedSharedDate, setSelectedSharedDate] = useState<string | null>(
    null,
  );
  const [isWorking, setIsWorking] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);
  const rangeInitialized = useRef(false);

  const initializeRange = useCallback((savedEntries: Entries) => {
    const savedDates = Object.keys(savedEntries).sort();
    if (savedDates.length > 0 && !rangeInitialized.current) {
      rangeInitialized.current = true;
      setRangeStart(savedDates[0]);
      setRangeEnd(savedDates[savedDates.length - 1]);
      setCalendarTargetMonth(savedDates[0]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getEntries()
        .then((savedEntries) => {
          if (!active) return;
          setEntries(savedEntries);
          initializeRange(savedEntries);
        })
        .catch((error: unknown) => {
          if (!active) return;
          setMessage({
            text:
              error instanceof Error
                ? `Couldn't load saved entries: ${error.message}`
                : "Couldn't load saved entries.",
            isError: true,
          });
        });

      return () => {
        active = false;
      };
    }, [initializeRange]),
  );

  const entryDates = useMemo(
    () => Object.keys(entries).sort(),
    [entries],
  );
  const rangeEntries = useMemo(() => {
    return filterEntriesByDateRange(entries, rangeStart, rangeEnd);
  }, [entries, rangeEnd, rangeStart]);
  const rangeEntryDates = useMemo(
    () => Object.keys(rangeEntries).sort(),
    [rangeEntries],
  );
  const excludedDateSet = useMemo(
    () => new Set(excludedDates),
    [excludedDates],
  );
  const includedRangeEntries = useMemo(
    () => filterEntriesByDateRange(entries, rangeStart, rangeEnd, excludedDates),
    [entries, excludedDates, rangeEnd, rangeStart],
  );
  const includedRangeDates = useMemo(
    () => Object.keys(includedRangeEntries),
    [includedRangeEntries],
  );
  const rangeBounds = useMemo(() => {
    if (!rangeStart || !rangeEnd) return null;
    return {
      start: rangeStart < rangeEnd ? rangeStart : rangeEnd,
      end: rangeStart < rangeEnd ? rangeEnd : rangeStart,
    };
  }, [rangeEnd, rangeStart]);
  const entriesBeforeRange = useMemo(
    () =>
      rangeBounds
        ? entryDates.filter((date) => date < rangeBounds.start)
        : [],
    [entryDates, rangeBounds],
  );
  const entriesAfterRange = useMemo(
    () =>
      rangeBounds
        ? entryDates.filter((date) => date > rangeBounds.end)
        : [],
    [entryDates, rangeBounds],
  );
  const rangeMarkings = useMemo(() => {
    const marks: Record<string, PeriodMarking> = {};
    const start = rangeStart < rangeEnd ? rangeStart : rangeEnd;
    const end = rangeStart < rangeEnd ? rangeEnd : rangeStart;

    for (const date of entryDates) {
      const isInRange = !!rangeStart && !!rangeEnd && date >= start && date <= end;
      marks[date] = {
        startingDay: false,
        endingDay: false,
        color: isInRange ? theme.accentSurface : "transparent",
        textColor: theme.text,
        marked: true,
        dotColor: theme.accent,
      };
    }

    if (rangeStart) {
      const endDate = rangeEnd || rangeStart;
      marks[rangeStart] = {
        startingDay: true,
        endingDay: rangeStart === endDate,
        color: theme.accent,
        textColor: "#ffffff",
      };
      if (rangeEnd && rangeEnd !== rangeStart) {
        marks[rangeEnd] = {
          startingDay: false,
          endingDay: true,
          color: theme.accent,
          textColor: "#ffffff",
        };
      }
    }
    return marks;
  }, [entryDates, rangeEnd, rangeStart, theme]);
  const conflictingDates = useMemo(() => {
    if (!pendingImport) return [];
    return Object.keys(pendingImport.entries).filter((date) =>
      Object.prototype.hasOwnProperty.call(entries, date),
    );
  }, [entries, pendingImport]);

  const exportDateSelection = async (
    selectedEntries: Entries,
    startDate: string,
    endDate: string,
  ) => {
    if (
      !startDate ||
      !endDate ||
      Object.keys(selectedEntries).length === 0 ||
      isWorking
    ) {
      return;
    }

    setIsWorking(true);
    setMessage(null);
    try {
      const contents = createEntriesExport(selectedEntries);
      const filename = createJsonExportFilename(
        settings.userName,
        startDate,
        endDate,
      );

      if (Platform.OS === "web") {
        const url = URL.createObjectURL(
          new Blob([contents], { type: "application/json" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const cacheDirectory = FileSystem.cacheDirectory;
        if (!cacheDirectory) {
          throw new Error("The device file cache is unavailable.");
        }
        const uri = `${cacheDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(uri, contents);
        if (!(await Sharing.isAvailableAsync())) {
          throw new Error("Sharing is not available on this device.");
        }
        await Sharing.shareAsync(uri, {
          dialogTitle: "Export FASTER entries",
          mimeType: "application/json",
          UTI: "public.json",
        });
      }

      setMessage({
        text: "Your JSON export is ready.",
        isError: false,
      });
    } catch (error) {
      setMessage({
        text:
          error instanceof Error
            ? `Couldn't export entries: ${error.message}`
            : "Couldn't export entries.",
        isError: true,
      });
    } finally {
      setIsWorking(false);
    }
  };

  const exportAllEntries = () => {
    if (entryDates.length === 0) return;
    setRangeEditorVisible(false);
    setRangeSelection(null);
    void exportDateSelection(
      entries,
      entryDates[0],
      entryDates[entryDates.length - 1],
    );
  };

  const exportSelectedRange = () => {
    void exportDateSelection(includedRangeEntries, rangeStart, rangeEnd);
  };

  const handleRangeDayPress = (date: string) => {
    rangeInitialized.current = true;
    setCalendarTargetMonth(date);
    if (!rangeSelection) return;
    const updatedRange = selectRangeDate(
      rangeStart,
      rangeEnd,
      rangeSelection,
      date,
    );
    if (
      updatedRange.startDate !== rangeStart ||
      updatedRange.endDate !== rangeEnd
    ) {
      setExcludedDates([]);
    }
    setRangeStart(updatedRange.startDate);
    setRangeEnd(updatedRange.endDate);
    setRangeSelection(updatedRange.nextSelection ?? rangeSelection);
  };

  const openRangeCalendar = (part: RangeSelectionPart) => {
    const selectedDate = part === "start" ? rangeStart : rangeEnd || rangeStart;
    setRangeEditorVisible(true);
    setCalendarTargetMonth(selectedDate || getLocalISODate());
    setCalendarInstance((current) => current + 1);
    setRangeSelection(part);
  };

  const toggleEntryExclusion = (date: string) => {
    if (excludedDateSet.has(date)) {
      setMessage(null);
      setExcludedDates((current) => current.filter((item) => item !== date));
      return;
    }

    if (isRangeBoundaryDate(date, rangeEntryDates)) {
      const error = "The first and last entries in the selected range must remain included.";
      setMessage({ text: error, isError: true });
      if (Platform.OS === "web") {
        window.alert(error);
      } else {
        Alert.alert("Cannot exclude boundary entries", error);
      }
      return;
    }

    setMessage(null);
    setExcludedDates((current) => [...current, date]);
  };

  const chooseImportFile = async () => {
    if (isWorking) return;

    setRangeEditorVisible(false);
    setRangeSelection(null);
    setMessage(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/json"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      const contents =
        Platform.OS === "web"
          ? asset.file
            ? await asset.file.text()
            : await (await fetch(asset.uri)).text()
          : await FileSystem.readAsStringAsync(asset.uri);
      const importedEntries = parseEntriesImport(contents);
      setPendingImport({ name: asset.name, entries: importedEntries });
    } catch (error) {
      setMessage({
        text:
          error instanceof Error
            ? `Couldn't read this entries file: ${error.message}`
            : "Couldn't read this entries file.",
        isError: true,
      });
    }
  };

  const chooseSharedFile = async () => {
    if (isWorking) return;

    setRangeEditorVisible(false);
    setRangeSelection(null);
    setMessage(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/json"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      const contents =
        Platform.OS === "web"
          ? asset.file
            ? await asset.file.text()
            : await (await fetch(asset.uri)).text()
          : await FileSystem.readAsStringAsync(asset.uri);
      const importedEntries = parseEntriesImport(contents);
      const dates = Object.keys(importedEntries).sort();
      setSharedImport({ name: asset.name, entries: importedEntries });
      setSelectedSharedDate(dates[dates.length - 1]);
    } catch (error) {
      setMessage({
        text:
          error instanceof Error
            ? `Couldn't open shared entries: ${error.message}`
            : "Couldn't open shared entries.",
        isError: true,
      });
    }
  };

  const applyImport = async (replaceMatchingDates: boolean) => {
    if (!pendingImport || isWorking) return;

    setIsWorking(true);
    setMessage(null);
    try {
      const result = await importEntries(
        pendingImport.entries,
        replaceMatchingDates,
      );
      const updatedEntries = await getEntries();
      setEntries(updatedEntries);
      initializeRange(updatedEntries);
      setPendingImport(null);
      setMessage({
        text: `Imported ${result.added} new ${
          result.added === 1 ? "entry" : "entries"
        }${result.replaced ? ` and replaced ${result.replaced}` : ""}${
          result.skipped ? `; kept ${result.skipped} existing` : ""
        }.`,
        isError: false,
      });
    } catch (error) {
      setMessage({
        text:
          error instanceof Error
            ? `Couldn't import entries: ${error.message}`
            : "Couldn't import entries.",
        isError: true,
      });
    } finally {
      setIsWorking(false);
    }
  };

  const confirmReplace = () => {
    const replace = () => void applyImport(true);
    const warning =
      "Entries on matching dates will be replaced by the imported entries. Other dates will be added.";

    if (Platform.OS === "web") {
      if (window.confirm(warning)) replace();
      return;
    }
    Alert.alert("Replace matching entries?", warning, [
      { text: "Cancel", style: "cancel" },
      { text: "Replace matching dates", style: "destructive", onPress: replace },
    ]);
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: theme.text }]}>Share and transfer</Text>
      <Text style={[styles.description, { color: theme.secondaryText }]}>
        Entries stay on this device unless you choose to export or share them.
        Exports may include reflection answers; review them before sharing.
        Share-screen exports are JSON. To create a single-entry PDF, use the
        Calendar.
      </Text>

      {message ? (
        <Text
          accessibilityRole={message.isError ? "alert" : "text"}
          style={[
            styles.message,
            { color: message.isError ? "#b42318" : theme.secondaryText },
          ]}
        >
          {message.text}
        </Text>
      ) : null}

      {pendingImport ? (
        <View
          style={[
            styles.previewPanel,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Review import
          </Text>
          <Text style={[styles.description, { color: theme.secondaryText }]}>
            {pendingImport.name}: {Object.keys(pendingImport.entries).length}{" "}
            {Object.keys(pendingImport.entries).length === 1 ? "entry" : "entries"}.
            {conflictingDates.length
              ? ` ${conflictingDates.length} date${
                  conflictingDates.length === 1 ? "" : "s"
                } already exist in your calendar.`
              : " None of these dates exist in your calendar."}
          </Text>
          <Text style={[styles.description, { color: theme.secondaryText }]}>
            This preview is view-only and is not saved unless you choose an
            import option.
          </Text>
          <ScrollView style={styles.previewList}>
            {Object.entries(pendingImport.entries)
              .sort(([left], [right]) => right.localeCompare(left))
              .map(([date, entry]) => (
                <EntryPreview
                  key={date}
                  date={date}
                  entry={entry}
                  conflicts={Object.prototype.hasOwnProperty.call(entries, date)}
                  theme={theme}
                />
              ))}
          </ScrollView>
          <View style={styles.actions}>
            <Pressable
              disabled={isWorking}
              onPress={() => setPendingImport(null)}
              style={[styles.button, { backgroundColor: theme.secondarySurface }]}
            >
              <Text style={[styles.buttonText, { color: theme.text }]}>
                Close preview
              </Text>
            </Pressable>
            <Pressable
              disabled={isWorking}
              onPress={() => void applyImport(false)}
              style={[styles.button, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.primaryButtonText}>
                {conflictingDates.length
                  ? "Add new dates only"
                  : "Add entries to calendar"}
              </Text>
            </Pressable>
            {conflictingDates.length > 0 ? (
              <Pressable
                disabled={isWorking}
                onPress={confirmReplace}
                style={[styles.button, styles.replaceButton]}
              >
                <Text style={styles.primaryButtonText}>
                  Replace matching dates
                </Text>
              </Pressable>
            ) : null}
          </View>
          {isWorking ? <ActivityIndicator color={theme.accent} /> : null}
        </View>
      ) : (
        <View
          style={[
            styles.panel,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Your entries
          </Text>
          <Text style={[styles.description, { color: theme.secondaryText }]}>
            {entryDates.length} {entryDates.length === 1 ? "entry" : "entries"}{" "}
            saved on this device.
          </Text>
          <View style={styles.exportActionRow}>
            <Pressable
              disabled={entryDates.length === 0 || isWorking}
              onPress={exportAllEntries}
              style={[
                styles.button,
                styles.exportActionButton,
                {
                  backgroundColor:
                    entryDates.length === 0 ? theme.mutedText : theme.accent,
                },
              ]}
            >
              <Text style={styles.primaryButtonText}>Export all</Text>
            </Pressable>
            <Pressable
              disabled={entryDates.length === 0 || isWorking}
              onPress={() => openRangeCalendar("start")}
              style={[
                styles.button,
                styles.exportActionButton,
                {
                  backgroundColor:
                    entryDates.length === 0 ? theme.mutedText : theme.accent,
                },
              ]}
            >
              <Text style={styles.primaryButtonText}>Export range</Text>
            </Pressable>
            <Pressable
              disabled={isWorking}
              onPress={() => void chooseImportFile()}
              style={[
                styles.button,
                styles.exportActionButton,
                styles.secondaryButton,
                { borderColor: theme.border },
              ]}
            >
              <Text style={[styles.buttonText, { color: theme.text }]}>
                Import
              </Text>
            </Pressable>
          </View>
          {rangeEditorVisible ? (
            <View style={[styles.rangeEditor, { borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Select export range
              </Text>
              <Text style={[styles.description, { color: theme.secondaryText }]}>
                Select beginning and end dates. Choosing the same date for both
                exports only that date as JSON.
              </Text>
              <View style={styles.dateSelection}>
                <Pressable
                  onPress={() => openRangeCalendar("start")}
                  style={[
                    styles.dateButton,
                    {
                      borderColor:
                        rangeSelection === "start" ? theme.accent : theme.border,
                      backgroundColor:
                        rangeSelection === "start"
                          ? theme.accentSurface
                          : theme.secondarySurface,
                    },
                  ]}
                >
                  <Text style={[styles.dateButtonLabel, { color: theme.mutedText }]}>
                    Beginning
                  </Text>
                  <Text style={[styles.dateButtonValue, { color: theme.text }]}>
                    {rangeStart ? formatDate(rangeStart) : "Choose date"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => openRangeCalendar("end")}
                  disabled={!rangeStart}
                  style={[
                    styles.dateButton,
                    {
                      borderColor:
                        rangeSelection === "end" ? theme.accent : theme.border,
                      backgroundColor:
                        rangeSelection === "end"
                          ? theme.accentSurface
                          : theme.secondarySurface,
                    },
                    !rangeStart && styles.disabledButton,
                  ]}
                >
                  <Text style={[styles.dateButtonLabel, { color: theme.mutedText }]}>
                    End
                  </Text>
                  <Text style={[styles.dateButtonValue, { color: theme.text }]}>
                    {rangeEnd ? formatDate(rangeEnd) : "Choose date"}
                  </Text>
                </Pressable>
              </View>
              <Calendar
                key={`${calendarInstance}-${settings.isDarkMode ? "dark" : "light"}`}
                current={calendarTargetMonth}
                onDayPress={(date) => handleRangeDayPress(date.dateString)}
                markedDates={rangeMarkings}
                markingType="period"
                theme={{
                  calendarBackground: theme.surface,
                  backgroundColor: theme.surface,
                  textSectionTitleColor: theme.secondaryText,
                  dayTextColor: theme.text,
                  textDisabledColor: theme.mutedText,
                  monthTextColor: theme.text,
                  arrowColor: theme.accent,
                  todayTextColor: theme.accent,
                }}
              />
              <Text style={[styles.dateListTitle, { color: theme.text }]}>
                Dates with entries
              </Text>
              <Text style={[styles.description, { color: theme.secondaryText }]}>
                Tap a date to exclude or re-include it. The first and last dates
                in the range must remain included.
              </Text>
              {entriesBeforeRange.length > 0 ? (
                <Text style={[styles.description, { color: theme.secondaryText }]}>
                  {entriesBeforeRange.length}{" "}
                  {entriesBeforeRange.length === 1 ? "entry" : "entries"}{" "}
                  detected before the selected range, starting at{" "}
                  {formatDateForList(entryDates[0])}.
                </Text>
              ) : null}
              {entriesAfterRange.length > 0 ? (
                <Text style={[styles.description, { color: theme.secondaryText }]}>
                  {entriesAfterRange.length}{" "}
                  {entriesAfterRange.length === 1 ? "entry" : "entries"}{" "}
                  detected after the selected range, ending at{" "}
                  {formatDateForList(entryDates[entryDates.length - 1])}.
                </Text>
              ) : null}
              {rangeEntryDates.length > 0 ? (
                <View style={styles.dateList}>
                  {rangeEntryDates.map((date) => {
                    const isExcluded = excludedDateSet.has(date);
                    const isBoundary = isRangeBoundaryDate(
                      date,
                      rangeEntryDates,
                    );
                    return (
                      <Pressable
                        key={date}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: !isExcluded }}
                        accessibilityHint={
                          isBoundary
                            ? "This boundary date is required and cannot be excluded."
                            : undefined
                        }
                        onPress={() => toggleEntryExclusion(date)}
                        style={[
                          styles.dateChip,
                          {
                            backgroundColor: isExcluded
                              ? theme.secondarySurface
                              : theme.accentSurface,
                            borderColor: isExcluded
                              ? theme.border
                              : theme.accent,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dateChipText,
                            {
                              color: isExcluded ? theme.mutedText : theme.text,
                              textDecorationLine: isExcluded
                                ? "line-through"
                                : "none",
                            },
                          ]}
                        >
                          {formatDateForList(date)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <Text style={[styles.description, { color: theme.mutedText }]}>
                  No entries in the selected range.
                </Text>
              )}
              <Text style={[styles.description, { color: theme.secondaryText }]}>
                {rangeStart && rangeEnd
                  ? `${includedRangeDates.length} of ${rangeEntryDates.length} entries included in the selected range.`
                  : "Select both dates to choose entries to export."}
              </Text>
              <Pressable
                disabled={includedRangeDates.length === 0 || isWorking}
                onPress={exportSelectedRange}
                style={[
                  styles.button,
                  {
                    backgroundColor:
                      includedRangeDates.length === 0
                        ? theme.mutedText
                        : theme.accent,
                  },
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Export selected range as JSON
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setRangeEditorVisible(false);
                  setRangeSelection(null);
                }}
                style={[
                  styles.button,
                  styles.secondaryButton,
                  { borderColor: theme.border },
                ]}
              >
                <Text style={[styles.buttonText, { color: theme.text }]}>
                  Close range selection
                </Text>
              </Pressable>
            </View>
          ) : null}
          {isWorking ? <ActivityIndicator color={theme.accent} /> : null}
        </View>
      )}
      <View
        style={[
          styles.panel,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          View someone else&apos;s entries
        </Text>
        <Text style={[styles.description, { color: theme.secondaryText }]}>
          Open a FASTER JSON export to browse its entries. They remain
          view-only and will not be added to or replace your calendar.
        </Text>
        <View style={styles.sharedFileActions}>
          <Pressable
            disabled={isWorking}
            onPress={() => void chooseSharedFile()}
            style={[
              styles.button,
              styles.secondaryButton,
              styles.sharedFileAction,
              { borderColor: theme.border },
            ]}
          >
            <Text style={[styles.buttonText, { color: theme.text }]}>
              Choose shared data file
            </Text>
          </Pressable>
          {sharedImport ? (
            <Pressable
              disabled={isWorking}
              onPress={() => {
                setSharedImport(null);
                setSelectedSharedDate(null);
              }}
              style={[
                styles.button,
                styles.secondaryButton,
                styles.sharedFileAction,
                { borderColor: theme.border },
              ]}
            >
              <Text style={[styles.buttonText, { color: theme.text }]}>
                Clear selected file
              </Text>
            </Pressable>
          ) : null}
        </View>
        {sharedImport ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              {sharedImport.name} · {Object.keys(sharedImport.entries).length}{" "}
              {Object.keys(sharedImport.entries).length === 1 ? "entry" : "entries"}
            </Text>
            <View style={styles.dateList}>
              {Object.keys(sharedImport.entries)
                .sort((left, right) => left.localeCompare(right))
                .map((date) => {
                  const isSelected = selectedSharedDate === date;
                  return (
                    <Pressable
                      key={date}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setSelectedSharedDate(date)}
                      style={[
                        styles.dateChip,
                        {
                          backgroundColor: isSelected
                            ? theme.accentSurface
                            : theme.secondarySurface,
                          borderColor: isSelected ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dateChipText,
                          { color: theme.text },
                        ]}
                      >
                        {formatDateForList(date)}
                      </Text>
                    </Pressable>
                  );
                })}
            </View>
            {selectedSharedDate ? (
              <EntryDetailView
                entry={sharedImport.entries[selectedSharedDate]}
                date={formatDate(selectedSharedDate)}
                colors={settings.levelColors}
                theme={theme}
              />
            ) : null}
          </>
        ) : null}
        {isWorking ? <ActivityIndicator color={theme.accent} /> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 760,
    padding: 20,
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
  panel: {
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  exportActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  exportActionButton: {
    flexGrow: 1,
    flexBasis: 90,
    paddingHorizontal: 8,
  },
  sharedFileActions: {
    flexDirection: "row",
    gap: 8,
  },
  sharedFileAction: {
    flex: 1,
    paddingHorizontal: 8,
  },
  rangeEditor: {
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  dateSelection: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  dateButton: {
    flexGrow: 1,
    flexBasis: 180,
    minHeight: 64,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  dateButtonLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  dateButtonValue: {
    marginTop: 3,
    fontSize: 15,
    fontWeight: "600",
  },
  dateListTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  dateList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 4,
  },
  dateChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 16,
  },
  dateChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.5,
  },
  previewPanel: {
    maxHeight: "85%",
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  previewList: {
    flexShrink: 1,
    maxHeight: 360,
  },
  entryCard: {
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderRadius: 8,
  },
  entryDate: {
    fontSize: 16,
    fontWeight: "700",
  },
  conflictNotice: {
    color: "#b42318",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 3,
  },
  levelSection: {
    marginTop: 10,
  },
  levelTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 3,
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
  },
  answer: {
    marginTop: 6,
  },
  question: {
    fontSize: 13,
    fontWeight: "600",
  },
  actions: {
    gap: 8,
  },
  button: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
  },
  replaceButton: {
    backgroundColor: "#b42318",
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});
