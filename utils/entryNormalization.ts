import {
    createEmptyLevelResponses,
    EntryFormValues,
    LevelResponse,
    StoredEntry,
} from "../types/entry";
import { levelOptions } from "../data/levelOptions";

const levelByOptionId = new Map(
    levelOptions.map((option) => [option.id, option.level]),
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
    const selectedOptions = data.checkboxGroup;
    const levels = Array.from(
        new Set(
            selectedOptions.map((optionId) => {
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
        const selectedOption = response.selectedOptions.find((option) =>
            selectedOptions.includes(option),
        );

        responses[level] = {
            selectedOptions: selectedOption ? [selectedOption] : [],
            answers: selectedOption ? response.answers : ["", "", ""],
        };
    }

    return {
        levels,
        options: selectedOptions,
        responses,
        createdAt: new Date().toISOString(),
    };
}