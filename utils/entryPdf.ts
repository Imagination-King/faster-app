import { F_QUESTIONS } from "../constants/faster-questions";
import { LEVEL_LABELS, ORDER } from "../constants/levels";
import { levelBehaviors } from "../data/levelBehaviors";
import type { StoredEntry } from "../types/entry";
import { formatDate } from "./dateFormatting";

const behaviorById = new Map(levelBehaviors.map((behavior) => [behavior.id, behavior]));

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function createEntryPdfHtml(
  date: string,
  entry: StoredEntry,
  documentTitle = `FASTER Scale for ${formatDate(date)}`,
): string {
  const sections = ORDER.flatMap((level) => {
    const behaviors = entry.options
      .map((id) => {
        const behavior = behaviorById.get(id);
        if (!behavior) {
          throw new Error(`Unknown saved behavior ID: ${id}`);
        }
        return behavior.level === level ? behavior.label : null;
      })
      .filter((label): label is string => label !== null);
    const response = entry.responses?.[level];
    const primaryBehaviors = (response?.selectedOptions ?? []).map((id) => {
      const behavior = behaviorById.get(id);
      if (!behavior) {
        throw new Error(`Unknown primary behavior ID: ${id}`);
      }
      return behavior.label;
    });
    const answers = response?.answers ?? [];

    if (
      behaviors.length === 0 &&
      primaryBehaviors.length === 0 &&
      !answers.some((answer) => answer.trim())
    ) {
      return [];
    }

    return [
      `<section><h2>${escapeHtml(LEVEL_LABELS[level] ?? level)}</h2>`,
      behaviors.length
        ? `<ul>${behaviors.map((label) => `<li>${escapeHtml(label)}</li>`).join("")}</ul>`
        : "",
      primaryBehaviors.length
        ? `<h3>Most Powerful Behavior</h3><ul>${primaryBehaviors
            .map((label) => `<li>${escapeHtml(label)}</li>`)
            .join("")}</ul>`
        : "",
      ...answers.flatMap((answer, index) =>
        answer.trim()
          ? [
              `<h3>${escapeHtml(F_QUESTIONS[index])}</h3>`,
              `<p>${escapeHtml(answer).replace(/\n/g, "<br>")}</p>`,
            ]
          : [],
      ),
      "</section>",
    ];
  });

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(documentTitle)}</title>
    <style>
      @page { margin: 22mm 18mm; }
      body { color: #222; font: 12pt -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.5; }
      h1 { border-bottom: 2px solid #333; font-size: 22pt; padding-bottom: 8pt; }
      h2 { font-size: 15pt; margin: 18pt 0 6pt; }
      h3 { font-size: 11pt; margin: 12pt 0 3pt; }
      section { page-break-inside: avoid; }
      li, p { margin: 3pt 0; white-space: pre-wrap; overflow-wrap: anywhere; }
      ul { margin-top: 4pt; padding-left: 20pt; }
    </style>
  </head>
  <body>
    <h1>FASTER Scale for ${escapeHtml(formatDate(date))}</h1>
    ${sections.length ? sections.join("") : "<p>No behaviors or reflections recorded.</p>"}
  </body>
</html>`;
}
