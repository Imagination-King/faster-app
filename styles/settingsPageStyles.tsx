import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  // General Layout
  container: {
    flex: 1,
    backgroundColor: "#f4f6f8",
  },
  contentContainer: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  section: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  sectionHeaderTitle: {
    marginBottom: 0,
  },
  settingSummaryRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e9ecef",
  },
  settingSummaryRowLast: {
    borderBottomWidth: 0,
  },
  settingsColorPreview: {
    marginTop: 8,
  },
  settingSummaryText: {
    flex: 1,
    paddingRight: 12,
  },
  settingLabel: {
    color: "#333",
    fontSize: 16,
    fontWeight: "500",
  },
  settingValue: {
    color: "#73777d",
    fontSize: 14,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 480,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#fff",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dialogOption: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    color: "#222",
    fontSize: 20,
    fontWeight: "700",
  },
  modalDescription: {
    color: "#666",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#d5d9de",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: "#333",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 20,
  },
  modalAction: {
    minWidth: 88,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelAction: {
    backgroundColor: "#f0f2f4",
  },
  cancelActionText: {
    color: "#42464b",
    fontWeight: "600",
  },
  confirmAction: {
    backgroundColor: "#007bff",
  },
  confirmActionText: {
    color: "#fff",
    fontWeight: "600",
  },
  levelBadge: {
    width: 22,
    height: 22,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  levelBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },

  rgbControlsContainer: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  slidersColumn: {
    flex: 1,
  },
  // RGB Slider Overrides
  sliderContainer: {
    marginBottom: 12,
  },
  sliderLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  sliderLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  sliderValueContainer: {
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#ced4da",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1, // subtle lift for Android
  },
  sliderValue: {
    fontSize: 14,
    color: "#495057",
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 45,
    textAlign: "center",
  },

});
