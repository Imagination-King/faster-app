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
import {
  DARK_MODE_LEVEL_COLORS,
  DEFAULT_LEVEL_COLORS,
} from "../constants/levels";

export type LevelColors = Record<string, string>;
export type FormLayout = "single-page" | "questions-page" | "level-pages";

export interface AppSettings {
  userName: string;
  isDarkMode: boolean;
  levelColors: LevelColors;
  lightLevelColors: LevelColors;
  darkLevelColors: LevelColors;
  formLayout: FormLayout;
}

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
  isDarkMode: false,
  levelColors: DEFAULT_LEVEL_COLORS,
  lightLevelColors: DEFAULT_LEVEL_COLORS,
  darkLevelColors: DARK_MODE_LEVEL_COLORS,
  formLayout: "single-page",
};

const SETTINGS_KEY = "appSettings";

interface SettingsContextValue {
  settings: AppSettings;
  theme: AppTheme;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
  updateUserName: (userName: string) => Promise<boolean>;
  updateDarkMode: (isDarkMode: boolean) => Promise<boolean>;
  updateLevelColor: (level: string, color: string) => Promise<boolean>;
  updateLevelColors: (levelColors: LevelColors) => Promise<boolean>;
  resetColors: () => Promise<boolean>;
  updateFormLayout: (formLayout: FormLayout) => Promise<boolean>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AppSettings> & {
          levelColors?: LevelColors;
        };
        const isDarkMode = parsed.isDarkMode === true;
        const lightLevelColors = {
          ...DEFAULT_LEVEL_COLORS,
          ...(parsed.lightLevelColors ?? parsed.levelColors),
        };
        const darkLevelColors = {
          ...DARK_MODE_LEVEL_COLORS,
          ...parsed.darkLevelColors,
        };

        setSettings({
          userName: parsed.userName || "",
          isDarkMode,
          levelColors: isDarkMode ? darkLevelColors : lightLevelColors,
          lightLevelColors,
          darkLevelColors,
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

  const updateDarkMode = useCallback(
    (isDarkMode: boolean) =>
      updateSettings({
        isDarkMode,
        levelColors: isDarkMode
          ? settings.darkLevelColors
          : settings.lightLevelColors,
      }),
    [settings.darkLevelColors, settings.lightLevelColors, updateSettings],
  );

  const updateLevelColors = useCallback(
    (levelColors: LevelColors) =>
      updateSettings(
        settings.isDarkMode
          ? { levelColors, darkLevelColors: levelColors }
          : { levelColors, lightLevelColors: levelColors },
      ),
    [settings.isDarkMode, updateSettings],
  );

  const updateLevelColor = useCallback(
    (level: string, color: string) => {
      const activeColors = settings.isDarkMode
        ? settings.darkLevelColors
        : settings.lightLevelColors;
      return updateLevelColors({ ...activeColors, [level]: color });
    },
    [
      settings.darkLevelColors,
      settings.isDarkMode,
      settings.lightLevelColors,
      updateLevelColors,
    ],
  );

  const resetColors = useCallback(
    () =>
      updateLevelColors(
        settings.isDarkMode ? DARK_MODE_LEVEL_COLORS : DEFAULT_LEVEL_COLORS,
      ),
    [settings.isDarkMode, updateLevelColors],
  );

  const updateFormLayout = useCallback(
    (formLayout: FormLayout) => updateSettings({ formLayout }),
    [updateSettings],
  );

  const theme = settings.isDarkMode ? DARK_THEME : LIGHT_THEME;
  const value = useMemo(
    () => ({
      settings,
      theme,
      isLoading,
      refreshSettings,
      updateUserName,
      updateDarkMode,
      updateLevelColor,
      updateLevelColors,
      resetColors,
      updateFormLayout,
    }),
    [
      settings,
      theme,
      isLoading,
      refreshSettings,
      updateUserName,
      updateDarkMode,
      updateLevelColor,
      updateLevelColors,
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
