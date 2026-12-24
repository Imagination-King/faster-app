import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSettings } from "../hooks/useSettings";
import { getEntryMigrationConflictReport } from "../utils/startupEntryMigration";

export default function MigrationConflicts() {
  const { theme } = useSettings();
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setIsLoading(true);
      setLoadError(false);

      void getEntryMigrationConflictReport()
        .then((contents) => {
          if (isActive) setReport(contents);
        })
        .catch((error) => {
          console.error("Failed to load the migration conflict report:", error);
          if (isActive) setLoadError(true);
        })
        .finally(() => {
          if (isActive) setIsLoading(false);
        });

      return () => {
        isActive = false;
      };
    }, []),
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {isLoading ? (
        <Text style={[styles.message, { color: theme.secondaryText }]}>
          Loading migration report...
        </Text>
      ) : loadError ? (
        <Text style={[styles.message, { color: theme.secondaryText }]}>
          The migration report could not be loaded.
        </Text>
      ) : report === null ? (
        <Text style={[styles.message, { color: theme.secondaryText }]}>
          No migration report is available.
        </Text>
      ) : (
        <ScrollView
          style={styles.reportContainer}
          contentContainerStyle={styles.reportContent}
        >
          <Text
            selectable
            style={[
              styles.report,
              {
                color: theme.text,
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            {report}
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  message: {
    fontSize: 15,
  },
  reportContainer: {
    flex: 1,
  },
  reportContent: {
    flexGrow: 1,
  },
  report: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontFamily: "SpaceMono",
    fontSize: 12,
    lineHeight: 18,
  },
});
