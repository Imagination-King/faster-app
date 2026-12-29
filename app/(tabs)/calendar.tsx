import { CalendarDay } from "@/components/CalendarDay";
import { ActionButtons } from "@/components/EntryActionButtons";
import { EntryDetailView } from "@/components/EntryDetailView";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  LayoutAnimation,
  Pressable,
  Platform,
  ScrollView,
  Text,
  View
} from "react-native";
import { Calendar } from "react-native-calendars";
import { LEVEL_MARKERS, ORDER } from "../../constants/levels";
import { useOrientation } from "../../hooks/useOrientation";
import type { AppTheme } from "../../hooks/useSettings";
import { useSettings } from "../../hooks/useSettings";
import { styles } from "../../styles/calendarStyles";
import { StoredEntry } from "../../types/entry";
import { formatDate, getLocalISODate } from "../../utils/dateFormatting";
import { shareEntryPdf } from "../../utils/shareEntryPdf";

// --- 3. COMPACT STYLING FIX ---
const CALENDAR_THEME = {
  "stylesheet.calendar.main": {
    week: {
      marginVertical: 0,
      flexDirection: "row",
      justifyContent: "space-around",
      height: 60, // Restored your custom height
    },
  },
};

const CalendarHeader = ({
  isToday,
  onJumpToday,
  theme,
}: {
  isToday: boolean;
  onJumpToday: () => void;
  theme: AppTheme;
}) => (
  <View>
    <Text style={[styles.headerText, { color: theme.text }]}>
      Select a Date
    </Text>
    <Pressable
      style={[
        styles.jumpButton,
        { backgroundColor: theme.accent, borderColor: theme.accent },
        isToday && styles.jumpDisabled,
      ]}
      disabled={isToday}
      onPress={onJumpToday}
    >
      <Text
        style={[
          styles.buttonText,
          isToday && { color: theme.text, fontStyle: "italic" },
        ]}
      >
        {isToday ? "Today is already selected" : "Jump to Today"}
      </Text>
    </Pressable>
  </View>
);

export default function CalendarPage() {
  const orientation = useOrientation();
  const { settings, theme } = useSettings();
  const LEVEL_COLORS = settings.levelColors;
  const isLandscape = orientation === "landscape";
  const calendarTheme = {
    ...CALENDAR_THEME,
    backgroundColor: theme.background,
    calendarBackground: theme.surface,
    textSectionTitleColor: theme.secondaryText,
    selectedDayBackgroundColor: theme.accent,
    selectedDayTextColor: "#ffffff",
    todayTextColor: theme.accent,
    dayTextColor: theme.text,
    textDisabledColor: theme.mutedText,
    monthTextColor: theme.text,
    arrowColor: theme.accent,
  };

  const localToday = getLocalISODate();
  const [month, setMonth] = useState(localToday);
  const [selectedDate, setSelectedDate] = useState(localToday);
  const [entries, setEntries] = useState<Record<string, StoredEntry>>({});

  const currentEntry = entries[selectedDate];

  const getLowestLevel = (levels: string[]) => {
    for (let i = ORDER.length - 1; i >= 0; i--) {
      if (levels.includes(ORDER[i])) return ORDER[i];
    }
    return "";
  };

  const markedDates = useMemo(() => {
    const marks: any = {};
    Object.keys(entries).forEach((date) => {
      const level = getLowestLevel(entries[date].levels);
      marks[date] = {
        hasEntry: true,
        letter: LEVEL_MARKERS[level] ?? level,
        colorLevel: level,
      };
    });
    marks[selectedDate] = { ...marks[selectedDate], selected: true };
    return marks;
  }, [entries, selectedDate]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem("entries").then((saved) => {
        if (saved) setEntries(JSON.parse(saved));
      });
    }, []),
  );

  const handleDateSelect = (dateString: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setSelectedDate(dateString);
    setMonth(dateString);
  };

  const handleEntryDelete = async () => {
    Alert.alert(
      "Delete Entry",
      `Are you sure you want to delete the entry for ${formatDate(selectedDate)}?`,
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Delete",
          style: "destructive",
          onPress: async () => {
            const updatedEntries = { ...entries };
            delete updatedEntries[selectedDate];
            LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
            setEntries(updatedEntries);
            await AsyncStorage.setItem(
              "entries",
              JSON.stringify(updatedEntries),
            );
          },
        },
      ],
    );
  };

  const handleEntryPdfShare = async () => {
    if (!currentEntry) return;

    try {
      await shareEntryPdf(selectedDate, currentEntry, settings.userName);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Please try again.";
      if (Platform.OS === "web") {
        window.alert(`Couldn't share entry PDF\n${message}`);
      } else {
        Alert.alert("Couldn't share entry PDF", message);
      }
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={isLandscape ? styles.mainSplitView : styles.mainSingleView}>
          <View style={isLandscape ? styles.leftColumn : styles.fullWidth}>
            <CalendarHeader
              isToday={selectedDate === localToday}
              onJumpToday={() => handleDateSelect(localToday)}
              theme={theme}
            />

            <View
              style={[
                styles.calendarCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Calendar
                // --- 2. JUMP TO MONTH FIX ---
                // Using the month as part of the key forces the component to remount
                // and snap to the "current" prop when you jump to today.
                key={`${month.substring(0, 7)}-${settings.isDarkMode ? "dark" : "light"}`}
                current={month}
                onMonthChange={(date) => setMonth(date.dateString)}
                enableSwipeMonths
                theme={calendarTheme}
                style={styles.calendar}
                markedDates={markedDates}
                dayComponent={({ date, state, marking }) => (
                  <CalendarDay
                    date={date}
                    state={state}
                    marking={marking}
                    colors={LEVEL_COLORS}
                    theme={theme}
                    onSelect={handleDateSelect}
                  />
                )}
              />
            </View>

            <ActionButtons
              selectedDate={selectedDate}
              hasEntry={!!currentEntry}
              onDelete={handleEntryDelete}
              onSharePdf={handleEntryPdfShare}
              shareColor={theme.accent}
            />
          </View>

          <View style={isLandscape ? styles.rightColumn : styles.fullWidth}>
            <EntryDetailView
              entry={currentEntry}
              date={formatDate(selectedDate)}
              colors={LEVEL_COLORS}
              theme={theme}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
