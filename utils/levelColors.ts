import { ORDER } from "../constants/levels";

export function levelColorsMatch(
  left: Record<string, string>,
  right: Record<string, string>,
) {
  return ORDER.every(
    (level) => left[level]?.toUpperCase() === right[level]?.toUpperCase(),
  );
}
