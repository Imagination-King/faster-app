import { F_QUESTIONS } from "@/constants/faster-questions";
import { LEVEL_LABELS, ORDER } from "@/constants/levels";
import { levelBehaviors } from "@/data/levelBehaviors";
import { styles } from "@/styles/calendarStyles";
import { ScrollView, Text, View } from "react-native";
import type { AppTheme } from "../hooks/useSettings";
import { StoredEntry } from "../types/entry";

const behaviorsByID = new Map(levelBehaviors.map((behavior) => [behavior.id, behavior]));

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
    (acc, behaviorID) => {
      const behavior = behaviorsByID.get(behaviorID);
      if (!behavior) {
        throw new Error(`Unknown saved behavior ID: ${behaviorID}`);
      }

      if (!acc[behavior.level]) acc[behavior.level] = [];
      acc[behavior.level].push(behavior.label);
      return acc;
    },
    {},
  );

  const getBehaviorLabel = (behaviorID: string) => {
    const behavior = behaviorsByID.get(behaviorID);
    if (!behavior) {
      throw new Error(`Unknown primary behavior ID: ${behaviorID}`);
    }
    return behavior.label;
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
        const behaviors = grouped[level] ?? [];
        const response = entry.responses?.[level];
        const reflectionBehaviors = response?.selectedOptions ?? [];
        const showResponse =
          reflectionBehaviors.length > 0 || hasAnswers(response?.answers);

        if (behaviors.length === 0 && !showResponse) return null;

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
            {behaviors.map((behavior, index) => (
              <Text
                key={index}
                style={[styles.bulletText, { color: theme.secondaryText }]}
              >
                {"\u2022 "}{behavior}
              </Text>
            ))}
            {showResponse && response && (
              <View style={{ marginTop: 8 }}>
                {reflectionBehaviors.length > 0 && (
                  <>
                    <Text
                      style={[
                        styles.bulletText,
                        { fontWeight: "600", color: theme.text },
                      ]}
                    >
                      Most Powerful Behavior
                    </Text>
                    {reflectionBehaviors.map((behavior, index) => (
                      <Text
                        key={index}
                        style={[
                          styles.bulletText,
                          { color: theme.secondaryText },
                        ]}
                      >
                        • {getBehaviorLabel(behavior)}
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
