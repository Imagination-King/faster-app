export const LEVEL_LABELS: Record<string, string> = {
  G: "Living in Restoration",
  F: "Forgetting Priorities",
  A: "Anxiety",
  S: "Speeding Up",
  T: "Ticked Off",
  E: "Exhausted",
  R: "Relapse",
};

export const LEVEL_MARKERS: Record<string, string> = {
  G: "L",
  F: "F",
  A: "A",
  S: "S",
  T: "T",
  E: "E",
  R: "R",
};

export const ORDER = ["G", "F", "A", "S", "T", "E", "R"];

export const DEFAULT_LEVEL_COLORS: Record<string, string> = {
  G: "#22c55e",
  F: "#facc15",
  A: "#f59e08",
  S: "#f97316",
  T: "#fb7185",
  E: "#ec4899",
  R: "#dc2626",
};

export const DARK_MODE_LEVEL_COLORS: Record<string, string> = {
  G: "#16a34a",
  F: "#d48106",
  A: "#d97706",
  S: "#ea580c",
  T: "#e85d75",
  E: "#db2777",
  R: "#b91c1c",
};

export const LEVEL_COLOR_SETS = [
  {
    name: "Default (Light)",
    colors: DEFAULT_LEVEL_COLORS,
  },
  {
    name: "Default (Dark)",
    colors: DARK_MODE_LEVEL_COLORS,
  },
  {
    name: "Grayscale",
    colors: {
      G: "#ffffff",
      F: "#a0a0a0",
      A: "#808080",
      S: "#606060",
      T: "#404040",
      E: "#202020",
      R: "#000000",
    },
  },
];

export const PRESET_COLORS = [
  "#6FCF97",
  "#F6A623",
  "#F63B3B",
  "#50E3C2",
  "#B388FF",
  "#F8E71C",
  "#FF6B6B",
  "#2E7D32",
  "#1976D2",
  "#7B1FA2",
  "#C2185B",
  "#00838F",
];
