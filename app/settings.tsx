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
import { LEVEL_LABELS, ORDER, PRESET_COLORS } from "../constants/levels";
import { useSettings } from "../hooks/useSettings";
import { styles } from "../styles/settingsPageStyles";
import { hexToRgb, rgbToHex } from "../utils/colorConversion";

export default function SettingsPage() {
  const {
    settings,
    updateUserName,
    updateLevelColor,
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

  const selectedLayout =
    FORM_LAYOUT_OPTIONS.find(
      (option) => option.value === settings.formLayout,
    ) ?? FORM_LAYOUT_OPTIONS[0];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.settingSummaryRow}
          onPress={openNameDialog}
        >
          <View style={styles.settingSummaryText}>
            <Text style={styles.settingLabel}>User name</Text>
            <Text style={styles.settingValue} numberOfLines={1}>
              {settings.userName.trim() || "Not set"}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#8a8a8a" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={styles.settingSummaryRow}
          onPress={() => setActiveDialog("layout")}
        >
          <View style={styles.settingSummaryText}>
            <Text style={styles.settingLabel}>Form layout</Text>
            <Text style={styles.settingValue} numberOfLines={1}>
              {selectedLayout.title}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#8a8a8a" />
        </Pressable>
      </View>

      {/* Level Colors Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, styles.sectionHeaderTitle]}>
            Level Colors
          </Text>
          <TouchableOpacity onPress={resetColors}>
            <Text style={styles.resetLink}>Reset all to Default</Text>
          </TouchableOpacity>
        </View>

        {ORDER.map((level) => (
          <View key={level}>
            <TouchableOpacity
              style={styles.levelRow}
              onPress={() => handleLevelToggle(level)}
            >
              <View style={styles.levelInfo}>
                <Text style={styles.levelLabel}>{LEVEL_LABELS[level]}</Text>
                <Text style={styles.levelCode}>{level}</Text>
              </View>
              <View
                style={[
                  styles.colorPreview,
                  { backgroundColor: settings.levelColors[level] },
                ]}
              />
            </TouchableOpacity>

            {selectedLevel === level && (
              <View style={styles.colorPickerContainer}>
                <Text style={styles.colorTip}>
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
                  />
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
          <View style={styles.modalCard} accessibilityViewIsModal>
            <Text style={styles.modalTitle}>User name</Text>
            <Text style={styles.modalDescription}>
              Choose the name shown on your home page.
            </Text>
            <TextInput
              autoFocus
              style={styles.modalInput}
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Enter your name"
              placeholderTextColor="#999"
              returnKeyType="done"
              onSubmitEditing={saveUserName}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalAction, styles.cancelAction]}
                onPress={() => setActiveDialog(null)}
              >
                <Text style={styles.cancelActionText}>Cancel</Text>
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
