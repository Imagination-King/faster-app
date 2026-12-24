import { StyleSheet, Text, View } from "react-native";
import { useOrientation } from "../../hooks/useOrientation";
import { useSettings } from "../../hooks/useSettings";

export default function Calendar() {
  const orientation = useOrientation();
  const { theme } = useSettings();
  return (
    <View
      style={[
        styles.container,
        {
          flexDirection: orientation === "landscape" ? "row" : "column",
          backgroundColor: theme.background,
        },
      ]}
    >
      <Text style={{ color: theme.text }}>
        This is where the share feature goes
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
