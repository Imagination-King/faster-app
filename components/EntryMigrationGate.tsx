import React, { ReactNode, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  applyEntryMigration,
  inspectEntryMigration,
} from "../utils/startupEntryMigration";
import type { EntryMigrationPlan } from "../utils/entryMigration";
import { useSettings } from "../hooks/useSettings";

type GateState =
  | { kind: "checking" }
  | { kind: "ready" }
  | { kind: "confirm"; plan: EntryMigrationPlan }
  | { kind: "migrating" }
  | { kind: "declined" }
  | { kind: "completed"; conflictsFileUri: string }
  | { kind: "error"; message: string };

export function EntryMigrationGate({ children }: { children: ReactNode }) {
  const { theme } = useSettings();
  const [state, setState] = useState<GateState>({ kind: "checking" });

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
      const conflictsFileUri = await applyEntryMigration(state.plan);
      setState(
        conflictsFileUri
          ? { kind: "completed", conflictsFileUri }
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
      ? "Older app data detected"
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
          <ActivityIndicator size="large"           color={theme.accent} />
        ) : state.kind === "confirm" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              This build stores behaviors by stable IDs so wording and
              translations can change without changing saved selections.
              Confirm to migrate your saved entries. Cancel leaves them
              untouched so you can downgrade.
            </Text>
            <Text style={[styles.note, { color: theme.mutedText }]}>
              If changed levels cause reflection conflicts, neither behavior
              will be made primary. Their answers will be saved in
              merge_conflicts.json for review.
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
                onPress={confirmMigration}
              >
                <Text style={styles.confirmText}>Confirm migration</Text>
              </Pressable>
            </View>
          </>
        ) : state.kind === "declined" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Your saved data has not been changed. This build will not open it
              until migration is confirmed. Close the app and install the
              previous build to continue without migrating.
            </Text>
            <Pressable
              style={[styles.button, styles.confirmButton]}
              onPress={() => void inspectData()}
            >
              <Text style={styles.confirmText}>Review migration</Text>
            </Pressable>
          </>
        ) : state.kind === "completed" ? (
          <>
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Your entries were migrated successfully. Review the conflict
              report before resolving any moved reflections:
            </Text>
            <Text
              selectable
              style={[styles.fileLocation, { color: theme.secondaryText }]}
            >
              {state.conflictsFileUri}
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
  fileLocation: {
    color: "#333",
    fontSize: 13,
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
