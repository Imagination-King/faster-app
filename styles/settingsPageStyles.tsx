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
  resetLink: {
    color: "#ff0000",
    fontSize: 14,
    fontWeight: "500",
  },
  colorSetLabel: {
    color: "#666",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  colorSetList: {
    gap: 10,
    paddingBottom: 16,
  },
  colorSetCard: {
    width: 218,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    backgroundColor: "#fafafa",
  },
  colorSetCardSelected: {
    borderColor: "#007bff",
    backgroundColor: "#f4f8ff",
  },
  colorSetTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  colorSetTitle: {
    color: "#333",
    fontSize: 14,
    fontWeight: "600",
  },
  colorSetBadges: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  // Level Current Colors
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  levelInfo: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  levelCode: {
    fontSize: 12,
    color: "#999",
  },
  colorTip: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
    fontStyle: "italic",
  },
  levelBadge: {
    width: 22,
    height: 22,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  levelBadgeLarge: {
    width: 32,
    height: 32,
  },
  levelBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },

  // Level Color Editor
  colorPickerContainer: {
    marginVertical: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    backgroundColor: "#fafafa",
    borderRadius: 8,
  },
  presetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
    gap: 10,
  },
  presetColor: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#999",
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
  rgbPreview: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  rgbPreviewText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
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

  // Color Picker Buttons
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  applyButton: {
    flex: 2,
    backgroundColor: "#28a745",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#666",
    fontWeight: "500",
  },
});
