import { levelBehaviors } from "../data/levelBehaviors";
import type { StoredEntry } from "../types/entry";

const optionById = new Map(levelBehaviors.map((behavior) => [behavior.id, behavior]));
const optionIds = new Set(optionById.keys());
const optionsByNormalizedLabel = new Map<
  string,
  (typeof levelBehaviors)[number][]
>();

for (const behavior of levelBehaviors) {
  const key = normalizeLegacyValue(behavior.label);
  const matches = optionsByNormalizedLabel.get(key) ?? [];
  matches.push(behavior);
  optionsByNormalizedLabel.set(key, matches);
}

const LEGACY_OPTION_MIGRATIONS: Record<string, string[]> = {
  "G-Reaching Out to Others": ["true_accountability"],
  "G-Working to solve problems": ["working_to_resolve_problems"],
  "G-Keeping Commitments": ["keeping_commitments"],
  "G-Increasing in Relationships": ["increasing_in_relationships"],
  "F-Less time or energy for God, Meetings, Church": ["less_time_or_energy"],
  "F-Preoccupation with Material Things (TV, Social Media, Games, etc.)": [
    "preoccupation_with_material_things",
  ],
  "A-Worrying": ["worry"],
  "A-Replaying Past Negative Thoughts": ["replaying_old_negative_thoughts"],
  "A-Making Unrealistic Goals and To-Do Lists": [
    "making_goals_lists_you_cant_complete",
  ],
  "A-Using Over-the-Counter Medication for Pain, Sleep, Weight Control": [
    "using_otc_medication",
  ],
  "A-Fantasy, Co-Dependent Rescuing": ["fantasy", "codependent_rescuing"],
  "A-Seeking Drama, Gossiping": ["seeking_creating_drama", "gossip"],
  "S-Justifying Busy-ness, Workaholic": ["workaholic"],
  "S-Can't Turn Off Thoughts": ["cant_turn_off_thoughts"],
  "S-Skipping Meals": ["skipping_or_binge_eating"],
  "S-Binge Eating": ["skipping_or_binge_eating"],
  "S-Difficulty Being Alone and/or Being with People": [
    "difficulty_being_alone_or_with_people",
  ],
  "T-Constant Resentment": ["constant_resentments"],
  "T-Pushing People Away": ["pushing_others_away"],
  "T-Black and White Thinking": ["black_and_white_thinking"],
  "T-Overreacting to Situations": ["overreacting"],
  "T-Constant Blaming or Arguing": ["blaming", "arguing"],
  "T-Defensive Attitude": ["defensive"],
  "E-Always Tired": ["tired"],
  "T-People Angry with You": ["people_angry_with_you"],
  "T-No Goals or Motivation, Living in Survival Mode": [
    "no_goals",
    "survival_mode",
  ],
  "T-Missing Work or Important Events": ["missing_work"],
  "T-Irritable or Moody": ["irritability"],
  "T-No Appetite or Overeating": ["no_appetite"],
  "T-Constant Cravings for Old Coping Behaviors": [
    "constant_cravings_for_old_coping_behaviors",
  ],
  "T-Self-Abuse": ["self_abuse"],
  "T-Not Returning Phone Calls or Messages": ["not_returning_calls"],
  "R-Lost in the Addiction": ["lost_in_your_addiction"],
  "R-Feeling You Can't Manage Without the Coping Behaviors": [
    "cant_manage_without_coping_behaviors",
  ],
  "R-Living in the Shame and Guilt": [
    "reinforcement_of_shame_guilt_condemnation",
  ],
  "R-Feeling Abandoned, Hopeless, Condemned": [
    "feeling_abandoned_and_alone",
  ],
};

const PREFERRED_PRIMARY_MIGRATIONS: Record<string, string> = {
  "T-Constant Blaming or Arguing": "blaming",
  "T-No Goals or Motivation, Living in Survival Mode": "survival_mode",
  "A-Fantasy, Co-Dependent Rescuing": "fantasy",
  "A-Seeking Drama, Gossiping": "seeking_creating_drama",
};

for (const [legacyValue, targetIds] of Object.entries(
  LEGACY_OPTION_MIGRATIONS,
)) {
  for (const id of targetIds) {
    if (!optionIds.has(id)) {
      throw new Error(
        `Migration for "${legacyValue}" refers to missing option ID "${id}"`,
      );
    }
  }
}

for (const [legacyValue, preferredId] of Object.entries(
  PREFERRED_PRIMARY_MIGRATIONS,
)) {
  if (!LEGACY_OPTION_MIGRATIONS[legacyValue]?.includes(preferredId)) {
    throw new Error(
      `Preferred primary "${preferredId}" is not a migration target for "${legacyValue}"`,
    );
  }
}

type AnswerTuple = [string, string, string];

export type EntryMigrationConflict = {
  date: string;
  targetLevel: string;
  responses: {
    originalLevel: string;
    primaryBehaviorId: string | null;
    legacyPrimary: string | null;
    answers: AnswerTuple;
  }[];
};

export type EntryMigrationPlan = {
  source: string;
  migrated: string;
  conflicts: EntryMigrationConflict[];
};

type ResponseCandidate = {
  originalLevel: string;
  primaryBehaviorId: string | null;
  legacyPrimary: string | null;
  answers: AnswerTuple;
};

function normalizeLegacyValue(value: string) {
  const label = /^[A-Z]-/.test(value) ? value.slice(2) : value;
  return label.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function mapOption(value: string): string[] {
  if (optionIds.has(value)) {
    return [value];
  }

  const explicitTargets = LEGACY_OPTION_MIGRATIONS[value];
  if (explicitTargets) {
    return explicitTargets;
  }

  const matches = optionsByNormalizedLabel.get(normalizeLegacyValue(value));
  if (!matches || matches.length === 0) {
    throw new Error(`No migration mapping found for option "${value}"`);
  }
  if (matches.length > 1) {
    throw new Error(`Ambiguous migration mapping for option "${value}"`);
  }

  return [matches[0].id];
}

function mapPrimary(value: string): string {
  return PREFERRED_PRIMARY_MIGRATIONS[value] ?? mapOption(value)[0];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAnswerTuple(value: unknown): value is AnswerTuple {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((answer) => typeof answer === "string")
  );
}

function validateEntry(entry: unknown, date: string) {
  if (
    !isRecord(entry) ||
    !Array.isArray(entry.options) ||
    !entry.options.every((option) => typeof option === "string") ||
    typeof entry.createdAt !== "string"
  ) {
    throw new Error(`Entry "${date}" has an invalid stored shape`);
  }

  if (entry.responses === undefined) return;
  if (!isRecord(entry.responses)) {
    throw new Error(`Entry "${date}" has invalid responses`);
  }

  for (const [level, response] of Object.entries(entry.responses)) {
    if (
      !isRecord(response) ||
      !Array.isArray(response.selectedOptions) ||
      !response.selectedOptions.every(
        (option) => typeof option === "string",
      ) ||
      !isAnswerTuple(response.answers)
    ) {
      throw new Error(`Entry "${date}" has an invalid response for "${level}"`);
    }
  }
}

function migrateEntry(
  entry: unknown,
  date: string,
  conflicts: EntryMigrationConflict[],
): StoredEntry {
  if (!isRecord(entry) || !Array.isArray(entry.options)) {
    throw new Error(`Entry "${date}" has an invalid options list`);
  }
  const legacyOptions = entry.options;
  if (!legacyOptions.every((option): option is string => typeof option === "string")) {
    throw new Error(`Entry "${date}" has a non-string option`);
  }
  if (typeof entry.createdAt !== "string") {
    throw new Error(`Entry "${date}" has an invalid creation timestamp`);
  }

  const options = [
    ...new Set(legacyOptions.flatMap((option) => mapOption(option))),
  ];
  const levels = [
    ...new Set(
      options.map((id) => {
        const option = optionById.get(id);
        if (!option) {
          throw new Error(`Entry "${date}" refers to unknown option ID "${id}"`);
        }
        return option.level;
      }),
    ),
  ];

  const responseCandidates = new Map<string, ResponseCandidate[]>();
  const addCandidate = (level: string, candidate: ResponseCandidate) => {
    const candidates = responseCandidates.get(level) ?? [];
    candidates.push(candidate);
    responseCandidates.set(level, candidates);
  };

  if (entry.responses !== undefined) {
    if (!isRecord(entry.responses)) {
      throw new Error(`Entry "${date}" has invalid responses`);
    }

    for (const [originalLevel, rawResponse] of Object.entries(entry.responses)) {
      if (!isRecord(rawResponse)) {
        throw new Error(
          `Entry "${date}" has an invalid response for level "${originalLevel}"`,
        );
      }

      const selectedOptions = rawResponse.selectedOptions;
      const answers = rawResponse.answers;
      if (
        !Array.isArray(selectedOptions) ||
        !selectedOptions.every(
          (option): option is string => typeof option === "string",
        ) ||
        !isAnswerTuple(answers)
      ) {
        throw new Error(
          `Entry "${date}" has an invalid response for level "${originalLevel}"`,
        );
      }

      const primaryIds = [
        ...new Set(
          selectedOptions.map((legacyPrimary) => mapPrimary(legacyPrimary)),
        ),
      ];

      if (primaryIds.length > 0) {
        for (const primaryBehaviorId of primaryIds) {
          const targetOption = optionById.get(primaryBehaviorId);
          if (!targetOption) {
            throw new Error(
              `Entry "${date}" primary maps to unknown option ID "${primaryBehaviorId}"`,
            );
          }
          addCandidate(targetOption.level, {
            originalLevel,
            primaryBehaviorId,
            legacyPrimary:
              selectedOptions.find(
                (legacyPrimary) =>
                  mapPrimary(legacyPrimary) === primaryBehaviorId,
              ) ?? null,
            answers,
          });
        }
      } else if (answers.some((answer) => answer.trim())) {
        addCandidate(originalLevel, {
          originalLevel,
          primaryBehaviorId: null,
          legacyPrimary: null,
          answers,
        });
      }
    }
  }

  const responses: NonNullable<StoredEntry["responses"]> = {};
  for (const [targetLevel, candidates] of responseCandidates) {
    if (candidates.length > 1) {
      conflicts.push({
        date,
        targetLevel,
        responses: candidates,
      });
      continue;
    }

    const [candidate] = candidates;
    responses[targetLevel] = {
      selectedOptions: candidate.primaryBehaviorId
        ? [candidate.primaryBehaviorId]
        : [],
      answers: candidate.answers,
    };
  }

  return {
    levels,
    options,
    responses,
    createdAt: entry.createdAt,
  };
}

export function prepareEntryMigration(
  source: string | null,
): EntryMigrationPlan | null {
  if (source === null) {
    return null;
  }

  const rawEntries: unknown = JSON.parse(source);
  if (!isRecord(rawEntries)) {
    throw new Error("Stored entries are not a valid date-to-entry object");
  }

  for (const [date, entry] of Object.entries(rawEntries)) {
    validateEntry(entry, date);
  }

  const containsLegacyOption = Object.values(rawEntries).some((rawEntry) => {
    if (!isRecord(rawEntry)) return false;

    const selections = [
      ...(Array.isArray(rawEntry.options) ? rawEntry.options : []),
      ...(isRecord(rawEntry.responses)
        ? Object.values(rawEntry.responses).flatMap((response) =>
            isRecord(response) && Array.isArray(response.selectedOptions)
              ? response.selectedOptions
              : [],
          )
        : []),
    ];
    return selections.some(
      (selection) =>
        typeof selection !== "string" || !optionIds.has(selection),
    );
  });

  if (!containsLegacyOption) {
    return null;
  }

  const conflicts: EntryMigrationConflict[] = [];
  const migratedEntries: Record<string, StoredEntry> = {};
  for (const [date, entry] of Object.entries(rawEntries)) {
    migratedEntries[date] = migrateEntry(entry, date, conflicts);
  }

  return {
    source,
    migrated: JSON.stringify(migratedEntries),
    conflicts,
  };
}

