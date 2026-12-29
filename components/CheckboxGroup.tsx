import { Checkbox } from "expo-checkbox";
import React, { ReactNode } from "react";
import { Control, Controller } from "react-hook-form";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { LEVEL_LABELS, ORDER } from "../constants/levels";
import { LevelBehavior } from "../data/levelBehaviors";
import { useOrientation } from "../hooks/useOrientation";
import { useSettings } from "../hooks/useSettings";

interface CheckboxGroupProps {
  control: Control<any>;
  name: string;
  label?: string;
  behaviors: LevelBehavior[];
  row?: boolean;
  renderSectionFooter?: (
    level: string,
    checkedBehaviors: LevelBehavior[],
  ) => ReactNode;
}

export const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  control,
  name,
  label,
  behaviors,
  row,
  renderSectionFooter,
}) => {
  const orientation = useOrientation();
  const { theme } = useSettings();
  const shouldUseRow = row && orientation !== "landscape";

  // Convert values from saved entry back to normal text
  // Group behaviors by scale level; IDs are intentionally label-independent.
  const grouped: Record<string, LevelBehavior[]> = {};
  behaviors.forEach((bhv) => {
    const lvl = bhv.level || "OTHER";
    if (!grouped[lvl]) grouped[lvl] = [];
    grouped[lvl].push(bhv);
  });

  // Build ordered sections for rendering
  const sections = ORDER
    .filter((lvl) => grouped[lvl] && grouped[lvl].length > 0)
    .map((lvl) => ({
      key: lvl,
      title: LEVEL_LABELS[lvl] ?? lvl,
      data: grouped[lvl],
    }));

  // Dynamically choose columns based on available screen width.
  const { width: windowWidth } = useWindowDimensions();

  // Matches styles.contentContainer.padding in formStyles; landscape uses 32px instead.
  const CONTAINER_SIDE_PADDING = 16;
  const ITEM_GUTTER = 12; // horizontal space between items
  const MIN_ITEM_WIDTH = 200; // smallest acceptable item width; tune as needed

  const availableWidth = Math.max(0, windowWidth - CONTAINER_SIDE_PADDING * 2);

  // Estimate max columns that could fit given MIN_ITEM_WIDTH, then pick the largest
  // columns value (c) such that computed item width >= MIN_ITEM_WIDTH
  const maxEstimate = Math.max(
    1,
    Math.floor((availableWidth + ITEM_GUTTER) / (MIN_ITEM_WIDTH + ITEM_GUTTER)),
  );
  let columns = 1;
  for (let c = Math.min(maxEstimate, 6); c >= 1; c--) {
    const totalGutters = ITEM_GUTTER * (c - 1);
    const candidate = Math.floor((availableWidth - totalGutters) / c);
    if (candidate >= MIN_ITEM_WIDTH) {
      columns = c;
      break;
    }
  }

  // Layout constants for consistent vertical spacing
  const LINE_HEIGHT = 18; // px per text line
  const LINES_PER_ITEM = 3;
  const ITEM_MIN_HEIGHT = LINE_HEIGHT * LINES_PER_ITEM; // reserve 3-line height

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      )}

      <Controller
        name={name}
        control={control}
        rules={{
          validate: (value) =>
            (Array.isArray(value) && value.length > 0) ||
            "Please select at least 1",
        }}
        render={({ field, fieldState }) => (
          <View>
            {sections.map((section) => (
              <View key={section.key} style={styles.section}>
                <View
                  style={[
                    styles.levelHeader,
                    { backgroundColor: theme.accentSurface },
                  ]}
                >
                  <Text
                    style={[styles.levelHeaderText, { color: theme.accent }]}
                  >
                    {section.title}
                  </Text>
                </View>

                <View
                  style={[
                    styles.behaviorContainer,
                    shouldUseRow ? styles.behaviorRow : null,
                  ]}
                >
                  {section.data.map((bhv) => {
                    const checked =
                      Array.isArray(field.value) &&
                      field.value.includes(bhv.value);

                    const handleToggle = () => {
                      const current = Array.isArray(field.value)
                        ? field.value
                        : [];
                      const newValue = checked
                        ? current.filter((v: string) => v !== bhv.value)
                        : [...current, bhv.value];
                      field.onChange(newValue);
                    };

                    return (
                      <Pressable
                        key={`${bhv.value}-${bhv.label}`}
                        onPress={handleToggle}
                        style={({ pressed }) => [
                          styles.behaviorOption,
                          {
                            flexBasis: `${100 / columns}%`,
                            maxWidth: `${100 / columns}%`,
                            minHeight: ITEM_MIN_HEIGHT,
                            paddingVertical: 10,
                            backgroundColor: pressed
                              ? theme.pressed
                              : "transparent",
                            borderRadius: 8,
                          },
                        ]}
                      >
                        <View
                          style={styles.checkboxWrapper}
                          pointerEvents="none"
                        >
                          <Checkbox
                            value={checked}
                            color={checked ? theme.accent : undefined}
                          />
                        </View>

                        <Text
                          style={[
                            styles.behaviorLabel,
                            { color: theme.text },
                            { lineHeight: LINE_HEIGHT },
                          ]}
                        >
                          {bhv.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {renderSectionFooter ? (
                  renderSectionFooter(
                    section.key,
                    section.data.filter(
                      (behavior) =>
                        Array.isArray(field.value) &&
                        field.value.includes(behavior.value),
                    ),
                  )
                ) : null}

                <View
                  style={[
                    styles.sectionSeparator,
                    { backgroundColor: theme.border },
                  ]}
                />
              </View>
            ))}

            {fieldState.error && (
              <Text style={[styles.error, { color: "#ef4444" }]}>
                {fieldState.error.message}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "column",
  },
  label: {
    marginBottom: 8,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 12,
  },
  levelHeader: {
    backgroundColor: "#f2f6ff",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  levelHeaderText: {
    fontWeight: "700",
    fontSize: 14,
    color: "#0b5cff",
    textTransform: "uppercase",
  },
  // Acts as a wrapping row so items become grid cells
  behaviorContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    marginHorizontal: -8, // compensate for item padding
  },
  behaviorRow: {
    // kept for clarity; grid handled by flexBasis on items
  },
  behaviorOption: {
    flexDirection: "row",
    alignItems: "flex-start", // center checkbox vertically relative to the reserved height
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  // Wrapper to ensure checkbox stays centered and doesn't affect text flow
  checkboxWrapper: {
    justifyContent: "center",
    alignItems: "center",
    width: 28, // fixed space for checkbox to keep alignment consistent
  },
  behaviorLabel: {
    marginLeft: 8,
    flexShrink: 1,
    flexWrap: "wrap",
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginTop: 12,
  },
  error: {
    color: "red",
    marginTop: 4,
  },
});
