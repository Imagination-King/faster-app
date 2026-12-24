// src/components/ActionCard.tsx
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useSettings } from "../hooks/useSettings";

interface ActionCardProps {
  title: string;
  subtitle: string;
  onPress: () => void;
  isSecondary?: boolean;
}

export const ActionCard = ({
  title,
  subtitle,
  onPress,
  isSecondary,
}: ActionCardProps) => (
  <ActionCardContent
    title={title}
    subtitle={subtitle}
    onPress={onPress}
    isSecondary={isSecondary}
  />
);

function ActionCardContent({
  title,
  subtitle,
  onPress,
  isSecondary,
}: ActionCardProps) {
  const { theme } = useSettings();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: isSecondary
            ? theme.secondarySurface
            : theme.surface,
        },
      ]}
      onPress={onPress}
    >
      <Text style={[styles.title, { color: theme.accent }]}>{title} →</Text>
      <Text style={[styles.subtitle, { color: theme.secondaryText }]}>
        {subtitle}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryCard: {
    backgroundColor: "#f8f9fa",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#007bff",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
  },
});
