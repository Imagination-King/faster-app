import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

export type LevelColors = Record<string, string>;
export type FormLayout = "single-page" | "questions-page" | "level-pages";

export interface AppSettings {
  userName: string;
  levelColors: LevelColors;
  formLayout: FormLayout;
}

const DEFAULT_LEVEL_COLORS: LevelColors = {
  G: "#6FCF97",
  F: "#F6A623",
  A: "#F63B3B",
  S: "#50E3C2",
  T: "#B388FF",
  E: "#F8E71C",
  R: "#FF6B6B",
};

const DEFAULT_SETTINGS: AppSettings = {
  userName: "",
  levelColors: DEFAULT_LEVEL_COLORS,
  formLayout: "single-page",
};

const SETTINGS_KEY = "appSettings";

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setSettings({
          userName: parsed.userName || "",
          levelColors: { ...DEFAULT_LEVEL_COLORS, ...parsed.levelColors },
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

  // Save settings to AsyncStorage
  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to save settings:", error);
      return false;
    }
    setSettings(updated);
    return true;
  };

  const updateUserName = (userName: string) => updateSettings({ userName });

  const updateLevelColor = (level: string, color: string) => {
    const newColors = { ...settings.levelColors, [level]: color };
    return updateSettings({ levelColors: newColors });
  };

  const resetColors = () =>
    updateSettings({ levelColors: DEFAULT_LEVEL_COLORS });

  const updateFormLayout = (formLayout: FormLayout) =>
    updateSettings({ formLayout });

  return {
    settings,
    isLoading,
    refreshSettings,
    updateUserName,
    updateLevelColor,
    resetColors,
    updateFormLayout,
  };
}
