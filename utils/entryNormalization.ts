import { levelBehaviors } from "../data/levelBehaviors";
import {
    createEmptyLevelResponses,
    EntryFormValues,
    LevelResponse,
    StoredEntry,
} from "../types/entry";

const levelByOptionId = new Map(
    levelBehaviors.map((option) => [option.id, option.level]),
);

export function toFormValues(entry: StoredEntry): EntryFormValues {
    return {
        checkboxGroup: entry.options,
        levelResponses: {
            ...createEmptyLevelResponses(),
            ...entry.responses,
        },
    };
}

export function toStoredEntry(data: EntryFormValues): StoredEntry {
    const selectedBehaviors = data.checkboxGroup;
    const levels = Array.from(
        new Set(
            selectedBehaviors.map((optionId) => {
                const level = levelByOptionId.get(optionId);
                if (!level) {
                    throw new Error(`Unknown selected behavior ID: ${optionId}`);
                }
                return level;
            }),
        ),
    );

    const responses: Record<string, LevelResponse> = {};

    for (const [level, response] of Object.entries(data.levelResponses)) {
        const selectedBehavior = response.selectedOptions.find((behavior) =>
            selectedBehaviors.includes(behavior),
        );

        responses[level] = {
            selectedOptions: selectedBehavior ? [selectedBehavior] : [],
            answers: selectedBehavior ? response.answers : ["", "", ""],
        };
    }

    return {
        levels,
        options: selectedBehaviors,
        responses,
        createdAt: new Date().toISOString(),
    };
}