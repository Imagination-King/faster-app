import React, { ReactNode, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSettings } from "../hooks/useSettings";
import type { EntryMigrationPlan } from "../utils/entryMigration";
import {
  applyEntryMigration,
  inspectEntryMigration,
} from "../utils/startupEntryMigration";

type GateState =
  | { kind: "checking" }
  | { kind: "ready" }
  | { kind: "confirm"; plan: EntryMigrationPlan }
  | { kind: "migrating" }
  | { kind: "declined" }
  | { kind: "completed" }
  | { kind: "error"; message: string };

export function EntryMigrationGate({ children }: { children: ReactNode }) {
  const { theme } = useSettings();
  const [state, setState] = useState<GateState>({ kind: "checking" });
  const [showMigrationInfo, setShowMigrationInfo] = useState(false);

  const inspectData = useCallback(async () => {
    setState({ kind: "checking" });
    try {
      const plan = await inspectEntryMigration();
      setState(plan ? { kind: "confirm", plan } : { kind: "ready" });
    } catch (error) {
      setState({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "The saved data could not be checked.",
      });
    }
  }, []);

  useEffect(() => {
    void inspectData();
  }, [inspectData]);

  const confirmMigration = async () => {
    if (state.kind !== "confirm") return;

    setState({ kind: "migrating" });
    try {
      const hasConflicts = await applyEntryMigration(state.plan);
      setState(
        hasConflicts
          ? { kind: "completed" }
          : { kind: "ready" },
      );
    } catch (error) {
      setState({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "The saved data could not be migrated.",
      });
    }
  };

  if (state.kind === "ready") {
    return <>{children}</>;
  }

  const title =
    state.kind === "confirm"
      ? showMigrationInfo
        ? "Migration details"
        : "Older app data detected"
      : state.kind === "declined"
        ? "Migration not applied"
        : state.kind === "completed"
          ? "Migration complete"
          : state.kind === "error"
            ? "Couldn't migrate saved data"
            : "Preparing your data";

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {state.kind === "checking" || state.kind === "migrating" ? (
          <ActivityIndicator size="large" color={theme.accent} />
        ) : state.kind === "confirm" && showMigrationInfo ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Most behaviors were renamed, and will transfer automatically.
              Some notable renames and migration effects are listed here:
            </Text>
            <ScrollView style={styles.migrationDetails}>
              <Text style={[styles.migrationSection, { color: theme.text }]}>
                Combined behaviors
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Skipping Meals&quot; and &quot;Binge Eating&quot; become
                &quot;Skipping meals or binge-eating.&quot; If either old behavior
                was selected as the primary, the combination remains primary.
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Reaching Out to Others&quot; has been merged with
                &quot;True Accountability.&quot; If either old behavior
                was selected as the primary, the combination remains primary.
              </Text>
              <Text style={[styles.migrationSection, { color: theme.text }]}>
                Split behaviors
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Fantasy, Co-Dependent Rescuing&quot; becomes
                &quot;Fantasy&quot; and &quot;Co-dependent rescuing.&quot; If the
                old behavior was the primary, &quot;Fantasy&quot; is the primary
                after the update.
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Seeking Drama, Gossiping&quot; becomes
                &quot;Seeking/creating drama&quot; and &quot;Gossiping.&quot; If
                the old bevaior was the primary, &quot;Seeking/creating drama&quot; is
                the primary after the update.
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Constant Blaming or Arguing&quot; becomes
                &quot;Blaming&quot; and &quot;Arguing.&quot; If the old behavior was
                the primary, &quot;Blaming&quot; is the primary after the update.
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;No Goals or Motivation, Living in Survival Mode&quot;
                becomes &quot;No goals or motivation&quot; and &quot;Just
                &quot;trying to survive&quot;&quot;. If the old behavior was the primary,
                &quot;Just trying to survive&quot; is the primary after the
                update.
              </Text>
              <Text style={[styles.migrationSection, { color: theme.text }]}>
                Other notable changes
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;No Appetite or Overeating&quot; is now &quot;No
                appetite.&quot;
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Living in the Shame and Guilt&quot; is now
                &quot;Reinforcement of shame, guilt, condemnation.&quot;
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                &quot;Feeling Abandoned, Hopeless, Condemned&quot; is now
                &quot;Feeling abandoned and alone.&quot;
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                These behaviors stay selected but move from Ticked Off to
                Exhausted: &quot;People always angry with you;&quot; &quot;No goals or motivation;&quot;
                &quot;Just trying to survive;&quot; &quot;Missing work;&quot; &quot;Irritability;&quot;
                &quot;No appetite;&quot; &quot;Constant cravings for old coping behaviors;&quot;
                &quot;Self-abuse/self-harm;&quot; and &quot;Not returning phone calls or messages.&quot;
              </Text>
              <Text style={[styles.migrationDecision, { color: theme.secondaryText }]}>
                If a moved reflection collides with an existing Exhausted
                reflection, the reflection field for both Ticked Off and Exhausted will appear blank,
                however, both old reflections will appear in the report hosted on the home page.
              </Text>
            </ScrollView>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={() => setShowMigrationInfo(false)}
            >
              <Text style={styles.cancelText}>Back to update</Text>
            </Pressable>
          </>
        ) : state.kind === "confirm" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Using newer versions of this app will require a
              <Text style={{ fontWeight: "bold" }}> one-time update </Text>
              of all of your saved entries. Note, however, doing so will make your data
              <Text style={{ fontWeight: 'bold' }}> incompatible with older versions </Text>
              of the app. Once finished, there is no way to convert back.
            </Text>
            <Text style={[styles.note, { color: theme.mutedText }]}>
              There may be some entries that need review after the migration. If there are, a report will be available from the home screen.
            </Text>
            <Text style={[styles.description, { color: theme.secondaryText, fontWeight: 'bold' }]}>
              Continue with the update?
            </Text>
            <View style={styles.actions}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setState({ kind: "declined" })}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setShowMigrationInfo(true)}>
                <Text style={styles.cancelText}>Migration Info</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.confirmButton]}
                onPress={confirmMigration}
              >
                <Text style={styles.confirmText}>Confirm migration</Text>
              </Pressable>
            </View>
          </>
        ) : state.kind === "declined" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Your saved data has not been changed. Please review the migration
              information to use the current version of the app, or close the app
              and install an older version to keep using your current data.
            </Text>
            <View style={styles.actions}>
              {Platform.OS === "android" ? (
                <Pressable
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => BackHandler.exitApp()}
                >
                  <Text style={styles.cancelText}>Close app</Text>
                </Pressable>
              ) : null}
              <Pressable
                style={[styles.button, styles.confirmButton]}
                onPress={() => void inspectData()}
              >
                <Text style={styles.confirmText}>Review migration</Text>
              </Pressable>
            </View>
          </>
        ) : state.kind === "completed" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Your entries were migrated successfully. You can review the
              conflict report from the home screen.
            </Text>
            <Pressable
              style={[styles.button, styles.confirmButton]}
              onPress={() => setState({ kind: "ready" })}
            >
              <Text style={styles.confirmText}>Continue</Text>
            </Pressable>
          </>
        ) : state.kind === "error" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              {state.message}
            </Text>
            <Text style={[styles.note, { color: theme.mutedText }]}>
              The saved entries were not intentionally changed. Retry the
              check, or cancel to keep this build from opening the old data.
            </Text>
            <View style={styles.actions}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setState({ kind: "declined" })}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.confirmButton]}
                onPress={() => void inspectData()}
              >
                <Text style={styles.confirmText}>Retry</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f4f6f8",
  },
  card: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "90%",
    gap: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e1e5e9",
    borderRadius: 16,
    backgroundColor: "#fff",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  title: {
    color: "#222",
    fontSize: 21,
    fontWeight: "700",
  },
  description: {
    color: "#50565c",
    fontSize: 15,
    lineHeight: 22,
  },
  note: {
    color: "#6b7177",
    fontSize: 13,
    lineHeight: 19,
  },
  migrationDetails: {
    flexShrink: 1,
  },
  migrationDecision: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  migrationSection: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
  },
  button: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: "#f0f2f4",
  },
  cancelText: {
    color: "#42464b",
    fontWeight: "600",
  },
  confirmButton: {
    backgroundColor: "#007bff",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});
