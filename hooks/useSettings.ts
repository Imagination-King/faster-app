import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createElement,
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";
import {
  DARK_MODE_LEVEL_COLORS,
  DEFAULT_LEVEL_COLORS,
  LEVEL_COLOR_SETS,
  ORDER,
} from "../constants/levels";

export type LevelColors = Record<string, string>;
export type FormLayout = "single-page" | "questions-page" | "level-pages";
export type AppearanceMode = "system" | "light" | "dark";

export interface CustomLevelColorSet {
  id: string;
  name: string;
  colors: LevelColors;
}

export interface AppSettings {
  userName: string;
  appearanceMode: AppearanceMode;
  lightLevelColors: LevelColors;
  darkLevelColors: LevelColors;
  customLevelColorSets: CustomLevelColorSet[];
  formLayout: FormLayout;
}

export type ResolvedAppSettings = AppSettings & {
  isDarkMode: boolean;
  levelColors: LevelColors;
};

export interface AppTheme {
  background: string;
  surface: string;
  secondarySurface: string;
  text: string;
  secondaryText: string;
  mutedText: string;
  border: string;
  accent: string;
  accentSurface: string;
  inputBackground: string;
  pressed: string;
}

const LIGHT_THEME: AppTheme = {
  background: "#f4f6f8",
  surface: "#ffffff",
  secondarySurface: "#f8f9fa",
  text: "#222222",
  secondaryText: "#50565c",
  mutedText: "#73777d",
  border: "#e1e5e9",
  accent: "#007bff",
  accentSurface: "#e6f0ff",
  inputBackground: "#ffffff",
  pressed: "#e6f0ff",
};

const DARK_THEME: AppTheme = {
  background: "#101318",
  surface: "#1b2028",
  secondarySurface: "#242a34",
  text: "#f2f4f7",
  secondaryText: "#c2c8d0",
  mutedText: "#9ba3ae",
  border: "#343b47",
  accent: "#78aaff",
  accentSurface: "#26364d",
  inputBackground: "#252b35",
  pressed: "#303b4a",
};

const DEFAULT_SETTINGS: AppSettings = {
  userName: "",
  appearanceMode: "system",
  lightLevelColors: DEFAULT_LEVEL_COLORS,
  darkLevelColors: DARK_MODE_LEVEL_COLORS,
  customLevelColorSets: [],
  formLayout: "single-page",
};

const SETTINGS_KEY = "appSettings";

interface SettingsContextValue {
  settings: ResolvedAppSettings;
  theme: AppTheme;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
  updateUserName: (userName: string) => Promise<boolean>;
  updateAppearanceMode: (appearanceMode: AppearanceMode) => Promise<boolean>;
  updateLevelColor: (level: string, color: string) => Promise<boolean>;
  updateLevelColors: (levelColors: LevelColors) => Promise<boolean>;
  saveCustomLevelColorSet: (
    name: string,
    colors: LevelColors,
    id?: string,
  ) => Promise<boolean>;
  deleteCustomLevelColorSet: (id: string) => Promise<boolean>;
  resetColors: () => Promise<boolean>;
  updateFormLayout: (formLayout: FormLayout) => Promise<boolean>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function isCustomLevelColorSet(value: unknown): value is CustomLevelColorSet {
  if (!value || typeof value !== "object") return false;
  const palette = value as Record<string, unknown>;
  if (
    typeof palette.id !== "string" ||
    typeof palette.name !== "string" ||
    !palette.name.trim() ||
    !palette.colors ||
    typeof palette.colors !== "object"
  ) {
    return false;
  }

  const colors = palette.colors as Record<string, unknown>;
  return ORDER.every((level) => typeof colors[level] === "string");
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const systemColorScheme = useColorScheme();

  const refreshSettings = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AppSettings> & {
          levelColors?: LevelColors;
          isDarkMode?: boolean;
        };
        const appearanceMode =
          parsed.appearanceMode === "light" || parsed.appearanceMode === "dark"
            ? parsed.appearanceMode
            : parsed.appearanceMode === "system"
              ? "system"
              : typeof parsed.isDarkMode === "boolean"
                ? parsed.isDarkMode
                  ? "dark"
                  : "light"
                : "system";
        const lightLevelColors = {
          ...DEFAULT_LEVEL_COLORS,
          ...(parsed.lightLevelColors ??
            (parsed.isDarkMode !== true ? parsed.levelColors : undefined)),
        };
        const darkLevelColors = {
          ...DARK_MODE_LEVEL_COLORS,
          ...(parsed.darkLevelColors ??
            (parsed.isDarkMode === true ? parsed.levelColors : undefined)),
        };
        const customLevelColorSets = Array.isArray(
          parsed.customLevelColorSets,
        )
          ? parsed.customLevelColorSets.filter(isCustomLevelColorSet)
          : [];

        setSettings({
          userName: parsed.userName || "",
          appearanceMode,
          lightLevelColors,
          darkLevelColors,
          customLevelColorSets,
          formLayout:
            parsed.formLayout === "questions-page" ||
            parsed.formLayout === "level-pages"
              ? parsed.formLayout
              : "single-page",
        });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const updateSettings = useCallback(
    async (newSettings: Partial<AppSettings>) => {
      const updated = { ...settings, ...newSettings };
      try {
        await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to save settings:", error);
        return false;
      }
      setSettings(updated);
      return true;
    },
    [settings],
  );

  const updateUserName = useCallback(
    (userName: string) => updateSettings({ userName }),
    [updateSettings],
  );

  const updateAppearanceMode = useCallback(
    (appearanceMode: AppearanceMode) =>
      updateSettings({ appearanceMode }),
    [updateSettings],
  );

  const isDarkMode =
    settings.appearanceMode === "system"
      ? systemColorScheme === "dark"
      : settings.appearanceMode === "dark";
  const levelColors = isDarkMode
    ? settings.darkLevelColors
    : settings.lightLevelColors;

  const updateLevelColors = useCallback(
    (newLevelColors: LevelColors) =>
      updateSettings(
        isDarkMode
          ? { darkLevelColors: newLevelColors }
          : { lightLevelColors: newLevelColors },
      ),
    [isDarkMode, updateSettings],
  );

  const saveCustomLevelColorSet = useCallback(
    (name: string, colors: LevelColors, id?: string) => {
      const normalizedName = name.trim();
      if (!normalizedName) return Promise.resolve(false);

      const existing = id
        ? settings.customLevelColorSets.find((palette) => palette.id === id)
        : undefined;
      if (id && !existing) return Promise.resolve(false);

      const normalizedNameKey = normalizedName.toLowerCase();
      const duplicateName =
        LEVEL_COLOR_SETS.some(
          (palette) => palette.name.toLowerCase() === normalizedNameKey,
        ) ||
        settings.customLevelColorSets.some(
          (palette) =>
            palette.id !== id &&
            palette.name.toLowerCase() === normalizedNameKey,
        );
      if (duplicateName) return Promise.resolve(false);

      const palette: CustomLevelColorSet = {
        id: existing?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: normalizedName,
        colors: { ...colors },
      };
      const customLevelColorSets = existing
        ? settings.customLevelColorSets.map((item) =>
            item.id === existing.id ? palette : item,
          )
        : [...settings.customLevelColorSets, palette];

      return updateSettings({
        customLevelColorSets,
        ...(isDarkMode
          ? { darkLevelColors: palette.colors }
          : { lightLevelColors: palette.colors }),
      });
    },
    [isDarkMode, settings.customLevelColorSets, updateSettings],
  );

  const deleteCustomLevelColorSet = useCallback(
    (id: string) => {
      const customLevelColorSets = settings.customLevelColorSets.filter(
        (palette) => palette.id !== id,
      );
      if (customLevelColorSets.length === settings.customLevelColorSets.length) {
        return Promise.resolve(false);
      }
      return updateSettings({ customLevelColorSets });
    },
    [settings.customLevelColorSets, updateSettings],
  );

  const updateLevelColor = useCallback(
    (level: string, color: string) => {
      return updateLevelColors({ ...levelColors, [level]: color });
    },
    [levelColors, updateLevelColors],
  );

  const resetColors = useCallback(
    () =>
      updateLevelColors(
        isDarkMode ? DARK_MODE_LEVEL_COLORS : DEFAULT_LEVEL_COLORS,
      ),
    [isDarkMode, updateLevelColors],
  );

  const updateFormLayout = useCallback(
    (formLayout: FormLayout) => updateSettings({ formLayout }),
    [updateSettings],
  );

  const resolvedSettings = useMemo<ResolvedAppSettings>(
    () => ({ ...settings, isDarkMode, levelColors }),
    [settings, isDarkMode, levelColors],
  );
  const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;
  const value = useMemo(
    () => ({
      settings: resolvedSettings,
      theme,
      isLoading,
      refreshSettings,
      updateUserName,
      updateAppearanceMode,
      updateLevelColor,
      updateLevelColors,
      saveCustomLevelColorSet,
      deleteCustomLevelColorSet,
      resetColors,
      updateFormLayout,
    }),
    [
      resolvedSettings,
      theme,
      isLoading,
      refreshSettings,
      updateUserName,
      updateAppearanceMode,
      updateLevelColor,
      updateLevelColors,
      saveCustomLevelColorSet,
      deleteCustomLevelColorSet,
      resetColors,
      updateFormLayout,
    ],
  );

  return createElement(SettingsContext.Provider, { value }, children);
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }
  return context;
}
