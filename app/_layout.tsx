import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { EntryMigrationGate } from "../components/EntryMigrationGate";
import { SettingsProvider, useSettings } from "../hooks/useSettings";

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    // Allow the app to respond to orientation changes
    ScreenOrientation.unlockAsync();
  }, []);

  // Prevent rendering until the font has loaded or an error was returned
  if (!fontsLoaded) {
    return null;
  }

  return (
    <SettingsProvider>
      <RootNavigator />
    </SettingsProvider>
  );
}

function RootNavigator() {
  const { settings, theme } = useSettings();

  return (
    <EntryMigrationGate>
      <StatusBar style={settings.isDarkMode ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerTitleStyle: { color: theme.text },
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
        <Stack.Screen
          name="customize-scale-colors"
          options={{ title: "Customize Scale Colors" }}
        />
        <Stack.Screen
          name="migration-conflicts"
          options={{ title: "Migration Report" }}
        />
        <Stack.Screen name="entries/[date]" options={{ title: "New Entry" }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </EntryMigrationGate>
  );
}
