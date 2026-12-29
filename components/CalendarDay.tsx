import { styles } from "@/styles/calendarStyles";
import { Pressable, Text, View } from "react-native";
import type { AppTheme } from "../hooks/useSettings";

interface CalendarDayProps {
  date?: { day: number; dateString: string };
  state?: string;
  marking?: { selected?: boolean; letter?: string; colorLevel?: string };
  colors: Record<string, string>;
  theme: AppTheme;
  onSelect: (dateString: string) => void;
}

export const CalendarDay = ({
  date,
  state,
  marking,
  colors,
  theme,
  onSelect,
}: CalendarDayProps) => {
  if (!date) return null;

  const isSelected = marking?.selected;
  const letter = marking?.letter || "";
  const isExtraDay = state === "disabled";
  const badgeColor = letter
    ? colors[marking?.colorLevel ?? letter]
    : "transparent";

  return (
    <Pressable
      onPress={() => onSelect(date.dateString)}
      style={[
        styles.dayContainer,
        { backgroundColor: theme.surface, borderColor: theme.border },
        isSelected && styles.selectedDate,
        isSelected && { backgroundColor: theme.accent },
      ]}
    >
      <Text
        style={[
          styles.dayText,
          { color: theme.text },
          isSelected && styles.selectedDateText,
          isExtraDay && { color: theme.mutedText },
        ]}
      >
        {date.day}
      </Text>

      {letter && (
        <View
          style={[
            styles.symbolBadge,
            isExtraDay
              ? [styles.extraSymbolBadge, { backgroundColor: theme.border }]
              : { backgroundColor: badgeColor },
          ]}
        >
          <Text
            style={[
              styles.symbolText,
              isSelected && styles.selectedSymbolText,
              isExtraDay && styles.extraSymbolText,
            ]}
          >
            {letter}
          </Text>
        </View>
      )}
    </Pressable>
  );
};
