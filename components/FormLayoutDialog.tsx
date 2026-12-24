import { Ionicons } from "@expo/vector-icons";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSettings } from "../hooks/useSettings";
import type { FormLayout } from "../hooks/useSettings";

export const FORM_LAYOUT_OPTIONS: {
  value: FormLayout;
  title: string;
  description: string;
}[] = [
  {
    value: "single-page",
    title: "Everything on one page",
    description:
      "Show each level's questions directly below its checkboxes.",
  },
  {
    value: "questions-page",
    title: "Checkboxes, then questions",
    description:
      "Put all level checkboxes on one page and all questions on another.",
  },
  {
    value: "level-pages",
    title: "One page per level",
    description:
      "Give each FASTER level its own page with checkboxes and questions.",
  },
];

export function FormLayoutDialog({
  visible,
  selectedLayout,
  onClose,
  onSelect,
}: {
  visible: boolean;
  selectedLayout: FormLayout;
  onClose: () => void;
  onSelect: (layout: FormLayout) => Promise<boolean>;
}) {
  const { theme } = useSettings();

  const handleSelect = async (layout: FormLayout) => {
    const saved = await onSelect(layout);
    if (saved) {
      onClose();
    } else {
      Alert.alert("Couldn't save form layout", "Please try again.");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close form layout dialog"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
          accessibilityViewIsModal
        >
          <Text style={[styles.title, { color: theme.text }]}>
            Form layout
          </Text>
          <Text style={[styles.description, { color: theme.secondaryText }]}>
            Choose how the entry form is organized.
          </Text>
          <ScrollView style={styles.options}>
            {FORM_LAYOUT_OPTIONS.map((option) => {
              const selected = selectedLayout === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.option,
                    { borderBottomColor: theme.border },
                  ]}
                  onPress={() => handleSelect(option.value)}
                >
                  <View style={styles.optionText}>
                    <Text style={[styles.optionTitle, { color: theme.text }]}>
                      {option.title}
                    </Text>
                    <Text
                      style={[
                        styles.optionDescription,
                        { color: theme.mutedText },
                      ]}
                    >
                      {option.description}
                    </Text>
                  </View>
                  <Ionicons
                    name={selected ? "radio-button-on" : "radio-button-off"}
                    size={22}
                    color={selected ? theme.accent : theme.mutedText}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.actions}>
            <Pressable
              style={[
                styles.cancelButton,
                { backgroundColor: theme.secondarySurface },
              ]}
              onPress={onClose}
            >
              <Text
                style={[styles.cancelText, { color: theme.secondaryText }]}
              >
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  card: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "90%",
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#fff",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  title: {
    color: "#222",
    fontSize: 20,
    fontWeight: "700",
  },
  description: {
    color: "#666",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 8,
  },
  options: {
    flexShrink: 1,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e9ecef",
  },
  optionText: {
    flex: 1,
    paddingRight: 12,
  },
  optionTitle: {
    color: "#333",
    fontSize: 16,
    fontWeight: "500",
  },
  optionDescription: {
    color: "#666",
    fontSize: 13,
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
  },
  cancelButton: {
    minWidth: 88,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#f0f2f4",
  },
  cancelText: {
    color: "#42464b",
    fontWeight: "600",
  },
});
