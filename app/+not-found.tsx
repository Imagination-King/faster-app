import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSettings } from '../hooks/useSettings';

export default function NotFoundScreen() {
  const { theme } = useSettings();
  return (
    <>
      <Stack.Screen
        options={{
          title: "Oops! This screen doesn't exist.",
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          headerTitleStyle: { color: theme.text },
        }}
      />
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Link href="/(tabs)" style={{ color: theme.accent }}>
          Go to home screen
        </Link>
      </View>
    </>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
