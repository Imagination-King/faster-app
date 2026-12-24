import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  FORM_LAYOUT_OPTIONS,
  FormLayoutDialog,
} from "../components/FormLayoutDialog";
import { LevelColorPreview } from "../components/LevelColorPreview";
import { ScaleColorsDialog } from "../components/ScaleColorsDialog";
import { LEVEL_COLOR_SETS } from "../constants/levels";
import { AppearanceMode, useSettings } from "../hooks/useSettings";
import { styles } from "../styles/settingsPageStyles";
import { levelColorsMatch } from "../utils/levelColors";

type ActiveDialog = "appearance" | "name" | "layout" | "colors" | null;

const APPEARANCE_OPTIONS: { value: AppearanceMode; label: string }[] = [
  { value: "system", label: "Use system setting" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function SettingsPage() {
  const {
    settings,
    theme,
    updateUserName,
    updateAppearanceMode,
    updateFormLayout,
  } = useSettings();
  const [nameDraft, setNameDraft] = useState("");
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const reopenColorsOnFocus = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (reopenColorsOnFocus.current) {
        reopenColorsOnFocus.current = false;
        setActiveDialog("colors");
      }
    }, []),
  );

  const selectedLayout =
    FORM_LAYOUT_OPTIONS.find(
      (option) => option.value === settings.formLayout,
    ) ?? FORM_LAYOUT_OPTIONS[0];
  const appearanceLabel =
    APPEARANCE_OPTIONS.find(
      (option) => option.value === settings.appearanceMode,
    )?.label ?? APPEARANCE_OPTIONS[0].label;
  const activePaletteName =
    [...LEVEL_COLOR_SETS, ...settings.customLevelColorSets].find((palette) =>
      levelColorsMatch(settings.levelColors, palette.colors),
    )?.name ?? "Custom colors";

  const openNameDialog = () => {
    setNameDraft(settings.userName);
    setActiveDialog("name");
  };

  const saveUserName = async () => {
    const saved = await updateUserName(nameDraft.trim());
    if (saved) {
      setActiveDialog(null);
    } else {
      Alert.alert("Couldn't save name", "Please try again.");
    }
  };

  const chooseAppearance = async (appearanceMode: AppearanceMode) => {
    const saved = await updateAppearanceMode(appearanceMode);
    if (saved) {
      setActiveDialog(null);
    } else {
      Alert.alert("Couldn't update appearance", "Please try again.");
    }
  };

  const customizePalette = (paletteName: string) => {
    reopenColorsOnFocus.current = true;
    setActiveDialog(null);
    router.push({
      pathname: "/customize-scale-colors",
      params: { palette: paletteName },
    });
  };

  const renderSettingRow = (
    label: string,
    value: string,
    onPress: () => void,
  ) => (
    <Pressable
      accessibilityRole="button"
      style={[
        styles.settingSummaryRow,
        { borderBottomColor: theme.border },
      ]}
      onPress={onPress}
    >
      <View style={styles.settingSummaryText}>
        <Text style={[styles.settingLabel, { color: theme.text }]}>
          {label}
        </Text>
        <Text
          style={[styles.settingValue, { color: theme.mutedText }]}
          numberOfLines={1}
        >
          {value}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.mutedText} />
    </Pressable>
  );

  const renderModalBackdrop = (label: string, onClose: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Close ${label} dialog`}
      style={StyleSheet.absoluteFill}
      onPress={onClose}
    />
  );

  const renderModalHeader = (title: string, onClose: () => void) => (
    <View style={styles.modalHeader}>
      <Text style={[styles.modalTitle, { color: theme.text }]}>{title}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Close ${title}`}
        onPress={onClose}
        hitSlop={8}
      >
        <Ionicons name="close" size={24} color={theme.mutedText} />
      </Pressable>
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View
        style={[
          styles.section,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Account</Text>
        {renderSettingRow(
          "Display name",
          settings.userName.trim() || "Not set",
          openNameDialog,
        )}
        <View
          style={[
            styles.settingSummaryRow,
            styles.settingSummaryRowLast,
            { borderBottomColor: theme.border },
          ]}
        >
          <View style={styles.settingSummaryText}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Cloud Linking
            </Text>
            <Text style={[styles.settingValue, { color: theme.mutedText }]}>
              Coming soon
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.mutedText} />
        </View>
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Appearance
        </Text>
        {renderSettingRow("App Theme", appearanceLabel, () =>
          setActiveDialog("appearance"),
        )}
        {renderSettingRow("Form Layout", selectedLayout.title, () =>
          setActiveDialog("layout"),
        )}
        <Pressable
          accessibilityRole="button"
          style={[
            styles.settingSummaryRow,
            styles.settingSummaryRowLast,
            { borderBottomColor: theme.border },
          ]}
          onPress={() => setActiveDialog("colors")}
        >
          <View style={styles.settingSummaryText}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              {settings.isDarkMode ? "Scale Colors (Dark Mode)" : "Scale Colors (Light Mode)"}
            </Text>
            <Text style={[styles.settingValue, { color: theme.mutedText }]}>
              {activePaletteName}
            </Text>
            <LevelColorPreview
              colors={settings.levelColors}
              style={styles.settingsColorPreview}
            />
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.mutedText} />
        </Pressable>
      </View>

      <Modal
        visible={activeDialog === "appearance"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveDialog(null)}
      >
        <View style={styles.modalOverlay}>
          {renderModalBackdrop("appearance", () => setActiveDialog(null))}
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            accessibilityViewIsModal
          >
            {renderModalHeader("App Theme", () => setActiveDialog(null))}
            <Text
              style={[
                styles.modalDescription,
                { color: theme.secondaryText },
              ]}
            >
              Choose whether the app follows your device setting or uses a
              specific theme.
            </Text>
            {APPEARANCE_OPTIONS.map((option) => {
              const selected = settings.appearanceMode === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.dialogOption,
                    { borderBottomColor: theme.border },
                  ]}
                  onPress={() => void chooseAppearance(option.value)}
                >
                  <Text style={[styles.settingLabel, { color: theme.text }]}>
                    {option.label}
                  </Text>
                  <Ionicons
                    name={selected ? "radio-button-on" : "radio-button-off"}
                    size={22}
                    color={selected ? theme.accent : theme.mutedText}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>

      <Modal
        visible={activeDialog === "name"}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveDialog(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {renderModalBackdrop("display name", () => setActiveDialog(null))}
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            accessibilityViewIsModal
          >
            {renderModalHeader("Display name", () => setActiveDialog(null))}
            <Text
              style={[
                styles.modalDescription,
                { color: theme.secondaryText },
              ]}
            >
              Choose the name shown on your home page.
            </Text>
            <TextInput
              autoFocus
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Enter your name"
              placeholderTextColor={theme.mutedText}
              returnKeyType="done"
              onSubmitEditing={saveUserName}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={[
                  styles.modalAction,
                  styles.cancelAction,
                  { backgroundColor: theme.secondarySurface },
                ]}
                onPress={() => setActiveDialog(null)}
              >
                <Text
                  style={[
                    styles.cancelActionText,
                    { color: theme.secondaryText },
                  ]}
                >
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modalAction, styles.confirmAction]}
                onPress={saveUserName}
              >
                <Text style={styles.confirmActionText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <FormLayoutDialog
        visible={activeDialog === "layout"}
        selectedLayout={settings.formLayout}
        onClose={() => setActiveDialog(null)}
        onSelect={updateFormLayout}
      />
      <ScaleColorsDialog
        visible={activeDialog === "colors"}
        onClose={() => setActiveDialog(null)}
        onCustomize={customizePalette}
      />
    </ScrollView>
  );
}
