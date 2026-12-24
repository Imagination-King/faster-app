import { Ionicons } from "@expo/vector-icons";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LEVEL_COLOR_SETS } from "../constants/levels";
import { useSettings } from "../hooks/useSettings";
import { styles } from "../styles/scaleColorStyles";
import { LevelColorPreview } from "./LevelColorPreview";
import { levelColorsMatch } from "../utils/levelColors";

interface PaletteRow {
  name: string;
  colors: Record<string, string>;
  key: string;
  source: string;
  isCustom: boolean;
  isActive: boolean;
  id?: string;
}

export function ScaleColorsDialog({
  visible,
  onClose,
  onCustomize,
}: {
  visible: boolean;
  onClose: () => void;
  onCustomize: (paletteName: string) => void;
}) {
  const {
    settings,
    theme,
    updateLevelColors,
    deleteCustomLevelColorSet,
  } = useSettings();
  const hasSavedPalette = [
    ...LEVEL_COLOR_SETS,
    ...settings.customLevelColorSets,
  ].some((palette) =>
    levelColorsMatch(settings.levelColors, palette.colors),
  );
  const palettes: PaletteRow[] = [
    ...LEVEL_COLOR_SETS.map((colorSet) => ({
      ...colorSet,
      key: `builtin:${colorSet.name}`,
      source: `builtin:${colorSet.name}`,
      isCustom: false,
      isActive: levelColorsMatch(settings.levelColors, colorSet.colors),
    })),
    ...settings.customLevelColorSets.map((colorSet) => ({
      ...colorSet,
      key: `custom:${colorSet.id}`,
      source: `custom:${colorSet.id}`,
      isCustom: true,
      isActive: levelColorsMatch(settings.levelColors, colorSet.colors),
    })),
    ...(!hasSavedPalette
      ? [
        {
          name: "Current Colors",
          colors: settings.levelColors,
          key: "current",
          source: "current",
          isCustom: false,
          isActive: true,
        },
      ]
      : []),
  ];

  const applyPalette = async (colors: Record<string, string>) => {
    const saved = await updateLevelColors(colors);
    if (saved) {
      onClose();
    } else {
      Alert.alert("Couldn't apply color set", "Please try again.");
    }
  };

  const confirmDelete = (id: string, name: string) => {
    Alert.alert(
      "Delete custom palette?",
      `"${name}" will be removed from your saved palettes.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const deleted = await deleteCustomLevelColorSet(id);
            if (!deleted) {
              Alert.alert("Couldn't delete palette", "Please try again.");
            }
          },
        },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close scale colors"
          style={styles.modalBackdrop}
          onPress={onClose}
        />
        <View
          style={[
            styles.paletteModalCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          accessibilityViewIsModal
        >
          <View style={styles.paletteModalHeader}>
            <View>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Scale Colors
              </Text>
              <Text
                style={[
                  styles.description,
                  styles.paletteModalDescription,
                  { color: theme.secondaryText },
                ]}
              >
                {settings.isDarkMode ? "Dark" : "Light"} mode
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close scale colors"
              onPress={onClose}
              hitSlop={8}
            >
              <Ionicons name="close" size={24} color={theme.mutedText} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.paletteModalScroll}
            contentContainerStyle={styles.paletteModalContent}
          >
            <Text style={[styles.description, { color: theme.secondaryText }]}>
              Choose a preset for this mode, or customize its colors.
            </Text>
            {palettes.map((palette) => {
              const customPaletteId = palette.isCustom
                ? palette.id
                : undefined;
              return (
                <View
                  key={palette.key}
                  style={[
                    styles.paletteRow,
                    {
                      backgroundColor: palette.isActive
                        ? theme.accentSurface
                        : theme.surface,
                      borderColor: palette.isActive
                        ? theme.accent
                        : theme.border,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${palette.name} color palette`}
                    accessibilityState={{ selected: palette.isActive }}
                    onPress={() => void applyPalette(palette.colors)}
                    style={styles.paletteSelectArea}
                  >
                    <View style={styles.paletteTitleRow}>
                      <Text
                        numberOfLines={1}
                        style={[styles.paletteName, { color: theme.text }]}
                      >
                        {palette.name}
                      </Text>
                    </View>
                    <LevelColorPreview
                      colors={palette.colors}
                      compact
                      style={styles.previewRow}
                    />
                  </Pressable>
                  <View
                    style={[
                      styles.paletteActions,
                      palette.isCustom && styles.paletteActionsCustom,
                    ]}
                  >
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Customize ${palette.name}`}
                      onPress={() => {
                        onClose();
                        onCustomize(palette.source);
                      }}
                      style={[
                        styles.paletteIconButton,
                        {
                          borderColor: theme.border,
                          backgroundColor: theme.surface,
                        },
                      ]}
                    >
                      <Ionicons
                        name="pencil-outline"
                        size={19}
                        color={theme.accent}
                      />
                    </TouchableOpacity>
                    {customPaletteId && (
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${palette.name}`}
                        onPress={() => confirmDelete(customPaletteId, palette.name)}
                        style={[
                          styles.paletteIconButton,
                          {
                            borderColor: theme.border,
                            backgroundColor: theme.surface,
                          },
                        ]}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={19}
                          color="#dc2626"
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
