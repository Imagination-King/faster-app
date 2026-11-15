import {
    createEmptyLevelResponses,
    EntryFormValues,
    LevelResponse,
    StoredEntry,
} from "../types/entry";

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
        new Set(selectedOptions.map((option) => option.charAt(0))),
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