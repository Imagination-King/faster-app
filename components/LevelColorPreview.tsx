import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { ORDER } from "../constants/levels";
import { styles } from "../styles/settingsPageStyles";

export function LevelColorPreview({
  colors,
  style,
  compact = false,
}: {
  colors: Record<string, string>;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}) {
  return (
    <View
      accessibilityLabel="Level color preview"
      style={[
        localStyles.row,
        compact && localStyles.compactRow,
        style,
      ]}
    >
      {ORDER.map((level) => (
        <View
          key={level}
          style={[
            styles.levelBadge,
            compact && localStyles.compactBadge,
            { backgroundColor: colors[level] },
          ]}
        >
          <Text
            style={[
              styles.levelBadgeText,
              compact && localStyles.compactLetter,
            ]}
          >
            {level}
          </Text>
        </View>
      ))}
    </View>
  );
}

const localStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  compactRow: {
    gap: 3,
  },
  compactBadge: {
    width: 18,
    height: 18,
    borderRadius: 6,
  },
  compactLetter: {
    fontSize: 9,
  },
});
