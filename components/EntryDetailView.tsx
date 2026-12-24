import { F_QUESTIONS } from "@/constants/faster-questions";
import { LEVEL_LABELS, ORDER } from "@/constants/levels";
import { levelOptions } from "@/data/levelOptions";
import { styles } from "@/styles/calendarStyles";
import { ScrollView, Text, View } from "react-native";
import type { AppTheme } from "../hooks/useSettings";
import { StoredEntry } from "../types/entry";

const optionsById = new Map(levelOptions.map((option) => [option.id, option]));

export const EntryDetailView = ({
  entry,
  date,
  colors,
  theme,
}: {
  entry?: StoredEntry;
  date: string;
  colors: Record<string, string>;
  theme: AppTheme;
}) => {
  if (!entry) {
    return (
      <View style={styles.emptyEntry}>
        <Text style={[styles.emptyEntryText, { color: theme.mutedText }]}>
          No entry for this date yet.
        </Text>
      </View>
    );
  }

  const grouped = entry.options.reduce<Record<string, string[]>>(
    (acc, optionId) => {
      const option = optionsById.get(optionId);
      if (!option) {
        throw new Error(`Unknown saved behavior ID: ${optionId}`);
      }

      if (!acc[option.level]) acc[option.level] = [];
      acc[option.level].push(option.label);
      return acc;
    },
    {},
  );

  const getOptionLabel = (optionId: string) => {
    const option = optionsById.get(optionId);
    if (!option) {
      throw new Error(`Unknown primary behavior ID: ${optionId}`);
    }
    return option.label;
  };

  const hasAnswers = (answers: string[] | undefined) =>
    answers?.some((answer) => answer.trim().length > 0) ?? false;

  return (
    <ScrollView
      style={[
        styles.entryDetailsBox,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text
        style={[
          styles.entryTitle,
          { color: theme.text, borderBottomColor: theme.border },
        ]}
      >
        FASTER Scale for {date}
      </Text>

      {ORDER.map((level) => {
        const options = grouped[level] ?? [];
        const response = entry.responses?.[level];
        const reflectionOptions = response?.selectedOptions ?? [];
        const showResponse =
          reflectionOptions.length > 0 || hasAnswers(response?.answers);

        if (options.length === 0 && !showResponse) return null;

        return (
          <View key={level} style={{ marginVertical: 8 }}>
            <Text
              style={[
                styles.bulletText,
                { fontWeight: "bold", color: colors[level] },
              ]}
            >
              {LEVEL_LABELS[level]}
            </Text>
            {options.map((option, index) => (
              <Text
                key={index}
                style={[styles.bulletText, { color: theme.secondaryText }]}
              >
                • {option}
              </Text>
            ))}
            {showResponse && response && (
              <View style={{ marginTop: 8 }}>
                {reflectionOptions.length > 0 && (
                  <>
                    <Text
                      style={[
                        styles.bulletText,
                        { fontWeight: "600", color: theme.text },
                      ]}
                    >
                      Most Powerful Behavior
                    </Text>
                    {reflectionOptions.map((option, index) => (
                      <Text
                        key={index}
                        style={[
                          styles.bulletText,
                          { color: theme.secondaryText },
                        ]}
                      >
                        • {getOptionLabel(option)}
                      </Text>
                    ))}
                  </>
                )}
                {response.answers.map((answer, index) =>
                  answer.trim() ? (
                    <View key={index} style={{ marginTop: 6 }}>
                      <Text
                        style={[
                          styles.bulletText,
                          { fontWeight: "600", color: theme.text },
                        ]}
                      >
                        {F_QUESTIONS[index]}
                      </Text>
                      <Text
                        style={[
                          styles.bulletText,
                          { color: theme.secondaryText },
                        ]}
                      >
                        {answer}
                      </Text>
                    </View>
                  ) : null,
                )}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};
