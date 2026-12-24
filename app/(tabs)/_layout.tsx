import { Ionicons } from "@expo/vector-icons";
import { router, Tabs } from "expo-router";
import { TouchableOpacity } from "react-native";
import { useSettings } from "../../hooks/useSettings";

export default function TabLayout() {
  const { theme } = useSettings();

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerTitleStyle: { color: theme.text },
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
        },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.mutedText,
        tabBarActiveBackgroundColor: theme.accentSurface,
        tabBarInactiveBackgroundColor: theme.surface,
        headerRight: () => (
          <>
            <TouchableOpacity
              onPress={() => router.push("/about")}
              style={{ paddingRight: 16 }}
            >
              <Ionicons
                name="help-circle-outline"
                size={24}
                color={theme.text}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={{ paddingRight: 16 }}
            >
              <Ionicons
                name="settings-outline"
                size={24}
                color={theme.text}
              />
            </TouchableOpacity>
          </>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Welcome",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size ?? 24} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: "Calendar",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" color={color} size={size ?? 24} />
          ),
        }}
      />
      <Tabs.Screen
        name="share"
        options={{
          title: "Share",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="share-social" color={color} size={size ?? 24} />
          ),
        }}
      />
    </Tabs>
  );
}
