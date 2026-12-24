import { Ionicons } from "@expo/vector-icons";
import {
  useLocalSearchParams,
  useNavigation,
  useRouter,
} from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { RGBSlider } from "../components/RGBSlider";
import {
  LEVEL_COLOR_SETS,
  LEVEL_LABELS,
  ORDER,
  PRESET_COLORS,
} from "../constants/levels";
import { useSettings } from "../hooks/useSettings";
import { styles } from "../styles/scaleColorStyles";
import { styles as settingsStyles } from "../styles/settingsPageStyles";
import { hexToRgb, rgbToHex } from "../utils/colorConversion";

type EditorTab = "grid" | "rgb";

export default function CustomizeScaleColorsPage() {
  const router = useRouter();
  const navigation = useNavigation();
  const { palette: paletteParam } = useLocalSearchParams<{
    palette?: string | string[];
  }>();
  const paletteName = Array.isArray(paletteParam)
    ? paletteParam[0]
    : paletteParam;
  const {
    settings,
    theme,
    isLoading,
    updateLevelColors,
    saveCustomLevelColorSet,
  } = useSettings();
  const [colors, setColors] = useState(settings.levelColors);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [colorState, setColorState] = useState({ r: 0, g: 0, b: 0 });
  const [activeTab, setActiveTab] = useState<EditorTab>("grid");
  const [customPaletteId, setCustomPaletteId] = useState<string | null>(null);
  const [customPaletteName, setCustomPaletteName] = useState("");
  const [saveDialogVisible, setSaveDialogVisible] = useState(false);
  const [paletteNameDraft, setPaletteNameDraft] = useState("");
  const didInitialize = useRef(false);
  const isBuiltInPalette = paletteName?.startsWith("builtin:") ?? false;
  const selectedPaletteName =
    paletteName === "current"
      ? "Current Colors"
      : paletteName?.startsWith("builtin:")
        ? paletteName.slice("builtin:".length)
        : paletteName?.startsWith("custom:")
          ? settings.customLevelColorSets.find(
              (set) => set.id === paletteName.slice("custom:".length),
            )?.name ?? "Scale Colors"
          : "Scale Colors";

  useEffect(() => {
    navigation.setOptions({ title: `Customize ${selectedPaletteName}` });
  }, [navigation, selectedPaletteName]);

  useEffect(() => {
    if (isLoading || didInitialize.current) return;

    let initialColors: Record<string, string> | undefined;
    if (paletteName === "current") {
      initialColors = settings.levelColors;
      setCustomPaletteName("Current Colors");
    } else if (paletteName?.startsWith("builtin:")) {
      const name = paletteName.slice("builtin:".length);
      const palette = LEVEL_COLOR_SETS.find((set) => set.name === name);
      initialColors = palette?.colors;
      setCustomPaletteName(name);
    } else if (paletteName?.startsWith("custom:")) {
      const id = paletteName.slice("custom:".length);
      const palette = settings.customLevelColorSets.find(
        (set) => set.id === id,
      );
      initialColors = palette?.colors;
      if (palette) {
        setCustomPaletteId(palette.id);
        setCustomPaletteName(palette.name);
      }
    }

    if (!initialColors) {
      didInitialize.current = true;
      Alert.alert("Color set not found", "Please choose a color set again.");
      router.back();
      return;
    }

    setColors({ ...initialColors });
    didInitialize.current = true;
  }, [
    isLoading,
    paletteName,
    router,
    settings.customLevelColorSets,
    settings.levelColors,
  ]);

  const toggleLevel = (level: string) => {
    if (selectedLevel === level) {
      setSelectedLevel(null);
      return;
    }
    setSelectedLevel(level);
    setColorState(hexToRgb(colors[level]));
    setActiveTab("grid");
  };

  const applyLevelColor = async () => {
    if (!selectedLevel) return;

    setColors({
      ...colors,
      [selectedLevel]: rgbToHex(colorState.r, colorState.g, colorState.b),
    });
    setSelectedLevel(null);
  };

  const cancelLevelColor = () => {
    if (selectedLevel) {
      setColorState(hexToRgb(colors[selectedLevel]));
    }
    setSelectedLevel(null);
  };

  const openSaveDialog = () => {
    setPaletteNameDraft("");
    setSaveDialogVisible(true);
  };

  const savePalette = async (name: string, id?: string) => {
    if (!name.trim()) {
      Alert.alert("Palette name required", "Enter a name for this palette.");
      return;
    }

    const duplicate = settings.customLevelColorSets.find(
      (palette) =>
        palette.id !== id &&
        palette.name.toLowerCase() === name.trim().toLowerCase(),
    );
    const conflictsWithPreset = LEVEL_COLOR_SETS.some(
      (palette) => palette.name.toLowerCase() === name.trim().toLowerCase(),
    );
    if (duplicate || conflictsWithPreset) {
      Alert.alert(
        "Palette name already exists",
        "Choose a different name for this custom palette.",
      );
      return;
    }

    const saved = await saveCustomLevelColorSet(name, colors, id);
    if (saved) {
      setSaveDialogVisible(false);
      router.back();
    } else {
      Alert.alert("Couldn't save palette", "Please try again.");
    }
  };

  const saveInPlace = async () => {
    const saved = customPaletteId
      ? await saveCustomLevelColorSet(
          customPaletteName,
          colors,
          customPaletteId,
        )
      : await updateLevelColors(colors);
    if (saved) {
      router.back();
    } else {
      Alert.alert("Couldn't save palette", "Please try again.");
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.page, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.sectionDescription, { color: theme.secondaryText }]}>
        Customize the colors for your{" "}
        {settings.isDarkMode ? "dark" : "light"} mode palette.
      </Text>
      {ORDER.map((level) => {
        const isExpanded = selectedLevel === level;
        const previewColor = isExpanded
          ? rgbToHex(colorState.r, colorState.g, colorState.b)
          : colors[level];

        return (
          <View key={level}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isExpanded }}
              style={[
                styles.levelRow,
                { borderBottomColor: theme.border },
              ]}
              onPress={() => toggleLevel(level)}
            >
              <Text style={[styles.levelName, { color: theme.text }]}>
                {LEVEL_LABELS[level]}
              </Text>
              <View
                accessibilityLabel={`${LEVEL_LABELS[level]} color preview`}
                style={[
                  styles.levelSwatch,
                  { backgroundColor: previewColor },
                ]}
              >
                <Text style={styles.levelSwatchText}>{level}</Text>
              </View>
              <Ionicons
                name={isExpanded ? "chevron-up" : "chevron-down"}
                size={20}
                color={theme.mutedText}
                style={{ marginLeft: 12 }}
              />
            </Pressable>

            {isExpanded && (
              <View
                style={[
                  styles.editor,
                  {
                    backgroundColor: theme.secondarySurface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tabs,
                    { borderBottomColor: theme.border },
                  ]}
                >
                  {(
                    [
                      ["grid", "Color Grid"],
                      ["rgb", "RGB Sliders"],
                    ] as const
                  ).map(([tab, label]) => {
                    const isActive = activeTab === tab;
                    return (
                      <Pressable
                        key={tab}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: isActive }}
                        style={[
                          styles.tab,
                          {
                            borderBottomColor: isActive
                              ? theme.accent
                              : "transparent",
                          },
                        ]}
                        onPress={() => setActiveTab(tab)}
                      >
                        <Text
                          style={[
                            styles.tabText,
                            {
                              color: isActive
                                ? theme.accent
                                : theme.secondaryText,
                            },
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {activeTab === "grid" ? (
                  <View style={styles.colorGrid}>
                    {PRESET_COLORS.map((color) => {
                      const isSelected =
                        rgbToHex(
                          colorState.r,
                          colorState.g,
                          colorState.b,
                        ).toUpperCase() === color.toUpperCase();
                      return (
                        <TouchableOpacity
                          key={color}
                          accessibilityRole="button"
                          accessibilityLabel={`Select ${color}`}
                          accessibilityState={{ selected: isSelected }}
                          style={[
                            styles.gridColor,
                            {
                              backgroundColor: color,
                              borderColor: isSelected
                                ? theme.text
                                : "transparent",
                            },
                          ]}
                          onPress={() => setColorState(hexToRgb(color))}
                        />
                      );
                    })}
                  </View>
                ) : (
                  <View style={settingsStyles.rgbControlsContainer}>
                    <View style={settingsStyles.slidersColumn}>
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
                    <View
                      style={[
                        styles.sliderPreview,
                        {
                          backgroundColor: rgbToHex(
                            colorState.r,
                            colorState.g,
                            colorState.b,
                          ),
                        },
                      ]}
                    >
                      <Text style={settingsStyles.levelBadgeText}>
                        {selectedLevel}
                      </Text>
                    </View>
                  </View>
                )}

                <View style={styles.editorActions}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: theme.accent, borderColor: theme.accent },
                    ]}
                    onPress={() => void applyLevelColor()}
                  >
                    <Text style={[styles.actionText, { color: "#ffffff" }]}>
                      Apply
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                    onPress={cancelLevelColor}
                  >
                    <Text style={[styles.actionText, { color: theme.text }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        );
      })}
      <View style={styles.savePaletteActions}>
        {isBuiltInPalette ? (
          <View
            style={[
              styles.savePaletteMessage,
              {
                backgroundColor: theme.secondarySurface,
                borderColor: theme.border,
              },
            ]}
          >
            <Text
              style={[
                styles.savePaletteMessageText,
                { color: theme.secondaryText },
              ]}
            >
              App-defined presets cannot be overwritten.
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.savePaletteButton,
              { backgroundColor: theme.accent },
            ]}
            onPress={() => void saveInPlace()}
          >
            <Text style={styles.savePaletteButtonText}>Save (Overwrite)</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          style={[
            styles.savePaletteButton,
            { backgroundColor: theme.accent },
          ]}
          onPress={openSaveDialog}
        >
          <Text style={styles.savePaletteButtonText}>
            Save as New Palette
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={saveDialogVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSaveDialogVisible(false)}
      >
        <KeyboardAvoidingView
          style={settingsStyles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close save palette dialog"
            style={StyleSheet.absoluteFill}
            onPress={() => setSaveDialogVisible(false)}
          />
          <View
            style={[
              settingsStyles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            accessibilityViewIsModal
          >
            <Text
              style={[settingsStyles.modalTitle, { color: theme.text }]}
            >
              Save Custom Palette
            </Text>
            <Text
              style={[
                settingsStyles.modalDescription,
                { color: theme.secondaryText },
              ]}
            >
              Give your custom color palette a name.
            </Text>
            <TextInput
              autoFocus
              style={[
                settingsStyles.modalInput,
                {
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              value={paletteNameDraft}
              onChangeText={setPaletteNameDraft}
              placeholder="Palette name"
              placeholderTextColor={theme.mutedText}
              returnKeyType="done"
              onSubmitEditing={() => void savePalette(paletteNameDraft)}
            />
            <View style={settingsStyles.modalActions}>
              <TouchableOpacity
                style={[
                  settingsStyles.modalAction,
                  { backgroundColor: theme.secondarySurface },
                ]}
                onPress={() => setSaveDialogVisible(false)}
              >
                <Text style={{ color: theme.secondaryText }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  settingsStyles.modalAction,
                  { backgroundColor: theme.accent },
                ]}
                onPress={() => void savePalette(paletteNameDraft)}
              >
                <Text style={{ color: "#ffffff", fontWeight: "600" }}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}
