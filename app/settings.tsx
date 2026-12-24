import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { RGBSlider } from ".././components/RGBSlider";
import {
  FORM_LAYOUT_OPTIONS,
  FormLayoutDialog,
} from "../components/FormLayoutDialog";
import {
  LEVEL_COLOR_SETS,
  LEVEL_LABELS,
  ORDER,
  PRESET_COLORS,
} from "../constants/levels";
import { useSettings } from "../hooks/useSettings";
import { styles } from "../styles/settingsPageStyles";
import { hexToRgb, rgbToHex } from "../utils/colorConversion";

export default function SettingsPage() {
  const {
    settings,
    theme,
    updateUserName,
    updateDarkMode,
    updateLevelColor,
    updateLevelColors,
    resetColors,
    updateFormLayout,
  } = useSettings();
  const [nameDraft, setNameDraft] = useState("");
  const [activeDialog, setActiveDialog] = useState<"name" | "layout" | null>(
    null,
  );
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [colorState, setColorState] = useState({ r: 0, g: 0, b: 0 });

  const handleLevelToggle = (level: string) => {
    if (selectedLevel === level) {
      setSelectedLevel(null);
    } else {
      setSelectedLevel(level);
      const rgb = hexToRgb(settings.levelColors[level]);
      setColorState(rgb);
    }
  };

  const onApplyColor = async () => {
    if (selectedLevel) {
      const hex = rgbToHex(colorState.r, colorState.g, colorState.b);
      await updateLevelColor(selectedLevel, hex);
      setSelectedLevel(null);
    }
  };

  const applyColorSet = async (colors: Record<string, string>) => {
    const saved = await updateLevelColors(colors);
    if (saved) {
      setSelectedLevel(null);
    } else {
      Alert.alert("Couldn't save colors", "Please try again.");
    }
  };

  const onResetColors = async () => {
    const saved = await resetColors();
    if (saved) {
      setSelectedLevel(null);
    } else {
      Alert.alert("Couldn't reset colors", "Please try again.");
    }
  };

  const selectedColorSet = LEVEL_COLOR_SETS.find((colorSet) =>
    ORDER.every(
      (level) =>
        settings.levelColors[level]?.toUpperCase() ===
        colorSet.colors[level].toUpperCase(),
    ),
  );

  const openNameDialog = () => {
    setNameDraft("");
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

  const onToggleDarkMode = async (isDarkMode: boolean) => {
    const saved = await updateDarkMode(isDarkMode);
    if (!saved) {
      Alert.alert("Couldn't update appearance", "Please try again.");
      return;
    }
    setSelectedLevel(null);
  };

  const selectedLayout =
    FORM_LAYOUT_OPTIONS.find(
      (option) => option.value === settings.formLayout,
    ) ?? FORM_LAYOUT_OPTIONS[0];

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
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Preferences
        </Text>
        <View
          style={[
            styles.settingSummaryRow,
            { borderBottomColor: theme.border },
          ]}
        >
          <View style={styles.settingSummaryText}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Dark mode
            </Text>
            <Text style={[styles.settingValue, { color: theme.mutedText }]}>
              {settings.isDarkMode ? "On" : "Off"}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Dark mode"
            value={settings.isDarkMode}
            onValueChange={(value) => void onToggleDarkMode(value)}
            trackColor={{ false: "#aeb4bc", true: theme.accent }}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          style={[
            styles.settingSummaryRow,
            { borderBottomColor: theme.border },
          ]}
          onPress={openNameDialog}
        >
          <View style={styles.settingSummaryText}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              User name
            </Text>
            <Text
              style={[styles.settingValue, { color: theme.mutedText }]}
              numberOfLines={1}
            >
              {settings.userName.trim() || "Not set"}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.mutedText} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={[
            styles.settingSummaryRow,
            { borderBottomColor: theme.border },
          ]}
          onPress={() => setActiveDialog("layout")}
        >
          <View style={styles.settingSummaryText}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Form layout
            </Text>
            <Text
              style={[styles.settingValue, { color: theme.mutedText }]}
              numberOfLines={1}
            >
              {selectedLayout.title}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.mutedText} />
        </Pressable>
      </View>

      {/* Level Colors Section */}
      <View
        style={[
          styles.section,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              styles.sectionHeaderTitle,
              { color: theme.text },
            ]}
          >
            Level Colors
          </Text>
          <TouchableOpacity onPress={() => void onResetColors()}>
            <Text style={[styles.resetLink, { color: theme.accent }]}>
              Reset to Default
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.colorSetLabel, { color: theme.secondaryText }]}>
          {settings.isDarkMode ? "Dark mode color set" : "Light mode color set"}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.colorSetList}
        >
          {LEVEL_COLOR_SETS.map((colorSet) => {
            const isSelected = selectedColorSet?.name === colorSet.name;
            return (
              <TouchableOpacity
                key={colorSet.name}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`${colorSet.name} color set`}
                style={[
                  styles.colorSetCard,
                  isSelected && styles.colorSetCardSelected,
                  {
                    borderColor: isSelected ? theme.accent : theme.border,
                    backgroundColor: isSelected
                      ? theme.accentSurface
                      : theme.secondarySurface,
                  },
                ]}
                onPress={() => void applyColorSet(colorSet.colors)}
              >
                <View style={styles.colorSetTitleRow}>
                  <Text style={[styles.colorSetTitle, { color: theme.text }]}>
                    {colorSet.name}
                  </Text>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={theme.accent}
                    />
                  )}
                </View>
                <View style={styles.colorSetBadges}>
                  {ORDER.map((level) => (
                    <View
                      key={level}
                      style={[
                        styles.levelBadge,
                        { backgroundColor: colorSet.colors[level] },
                      ]}
                    >
                      <Text style={styles.levelBadgeText}>{level}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.colorSetLabel, { color: theme.secondaryText }]}>
          Individual level colors
        </Text>
        {ORDER.map((level) => (
          <View key={level}>
            <TouchableOpacity
              style={[
                styles.levelRow,
                { borderBottomColor: theme.border },
              ]}
              onPress={() => handleLevelToggle(level)}
            >
              <View style={styles.levelInfo}>
                <Text style={[styles.levelLabel, { color: theme.text }]}>
                  {LEVEL_LABELS[level]}
                </Text>
                <Text style={[styles.levelCode, { color: theme.mutedText }]}>
                  {level}
                </Text>
              </View>
              <View
                accessibilityLabel={`${LEVEL_LABELS[level]} badge preview`}
                style={[
                  styles.levelBadge,
                  styles.levelBadgeLarge,
                  { backgroundColor: settings.levelColors[level] },
                ]}
              >
                <Text style={styles.levelBadgeText}>{level}</Text>
              </View>
            </TouchableOpacity>

            {selectedLevel === level && (
              <View
                style={[
                  styles.colorPickerContainer,
                  {
                    backgroundColor: theme.secondarySurface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.colorTip, { color: theme.secondaryText }]}>
                  Pick a color preset or adjust the RGB sliders below for a
                  custom color.
                </Text>
                <View style={styles.presetGrid}>
                  {PRESET_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[
                        styles.presetColor,
                        {
                          backgroundColor: c,
                          borderWidth:
                            rgbToHex(
                              colorState.r,
                              colorState.g,
                              colorState.b,
                            ) === c
                              ? 3
                              : 0,
                        },
                      ]}
                      onPress={() => setColorState(hexToRgb(c))}
                    />
                  ))}
                </View>

                <View style={styles.rgbControlsContainer}>
                  <View style={styles.slidersColumn}>
                    <RGBSlider
                      label="Red"
                      value={colorState.r}
                      color="#E63946"
                      onChange={(r) => setColorState({ ...colorState, r })}
                    />
                    <RGBSlider
                      label="Green"
                      value={colorState.g}
                      color="#2AA54B"
                      onChange={(g) => setColorState({ ...colorState, g })}
                    />
                    <RGBSlider
                      label="Blue"
                      value={colorState.b}
                      color="#1F77E2"
                      onChange={(b) => setColorState({ ...colorState, b })}
                    />
                  </View>
                  {/* Live Preview Box */}
                  <View
                    style={[
                      styles.rgbPreview,
                      {
                        backgroundColor: rgbToHex(
                          colorState.r,
                          colorState.g,
                          colorState.b,
                        ),
                      },
                    ]}
                  >
                    <Text style={styles.rgbPreviewText}>{selectedLevel}</Text>
                  </View>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.applyButton}
                    onPress={onApplyColor}
                  >
                    <Text style={styles.applyButtonText}>Apply Color</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setSelectedLevel(null)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}
      </View>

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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close dialog"
            style={StyleSheet.absoluteFill}
            onPress={() => setActiveDialog(null)}
          />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
            accessibilityViewIsModal
          >
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              User name
            </Text>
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
                style={[styles.modalAction, styles.cancelAction]}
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
    </ScrollView>
  );
}
