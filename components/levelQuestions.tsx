import { F_QUESTIONS } from "@/constants/faster-questions";
import { Picker } from "@react-native-picker/picker";
import React, { useRef } from "react";
import {
    Controller,
    useForm,
    useWatch
} from "react-hook-form";
import {
    Text,
    View
} from "react-native";
import { levelBehaviors } from "../data/levelBehaviors";
import { useSettings } from "../hooks/useSettings";
import { styles } from "../styles/formStyles";
import { EntryFormValues } from "../types/entry";
import { GrowingTextInput } from "./textInput";

export function LevelQuestions({
    control,
    level,
    checkedBehaviors,
    onAnswerFocus,
    onAnswerLayout,
}: {
    control: ReturnType<typeof useForm<EntryFormValues>>["control"];
    level: string;
    checkedBehaviors: (typeof levelBehaviors)[number][];
    onAnswerFocus: (answerField: View | null) => void;
    onAnswerLayout: (answerField: View | null) => void;
}) {
    const { theme } = useSettings();
    const answerFieldRefs = useRef<Record<number, View | null>>({});
    const selectedBehaviors = useWatch({
        control,
        name: `levelResponses.${level}.selectedOptions`,
    });
    const selectedBehavior =
        Array.isArray(selectedBehaviors) &&
        selectedBehaviors.some((value) =>
            checkedBehaviors.some((behavior) => behavior.value === value),
        );

    return (
        // Most Powerful Behavior prompt won't appear until a behavior is checked
        <View style={styles.questions}>
            {checkedBehaviors.length === 0 ? (
                <Text style={[styles.noBehaviors, { color: theme.mutedText }]}>
                    Option unavailable - No behaviors selected
                </Text>
            ) : (
                <>
                    <Text style={styles.questionLabel}>Most Powerful Behavior</Text>
                    <Controller
                        control={control}
                        name={`levelResponses.${level}.selectedOptions`}
                        render={({ field }) => {
                            const selectedBehavior = Array.isArray(field.value)
                                ? field.value.find((value) =>
                                    checkedBehaviors.some((behavior) => behavior.value === value),
                                ) ?? ""
                                : "";

                            // Selected behaviors from current level appear in Picker
                            return (
                                <Picker
                                    selectedValue={selectedBehavior}
                                    mode="dropdown"
                                    dropdownIconColor={theme.secondaryText}
                                    onValueChange={(value: string) =>
                                        field.onChange(value ? [value] : [])
                                    }
                                    style={[
                                        styles.selector,
                                        {
                                            backgroundColor: theme.inputBackground,
                                            color: theme.text,
                                        },
                                    ]}
                                >
                                    <Picker.Item
                                        label="Choose a behavior..."
                                        value=""
                                        color={theme.text}
                                    />
                                    {checkedBehaviors.map((behavior) => (
                                        <Picker.Item
                                            key={behavior.value}
                                            label={behavior.label}
                                            value={behavior.value}
                                            color={theme.text}
                                        />
                                    ))}
                                </Picker>
                            );
                        }}
                    />
                </>
            )}

            {/* Digging Deeper Questions don't appear until a behavior is selected */}
            {checkedBehaviors.length > 0 && !selectedBehavior ? (
                <Text style={[styles.noBehaviors, { color: theme.mutedText }]}>
                    Care to dig deeper? Choose one behavior listed above that resonates with you the most, and answer the questions that appear here.
                </Text>
            ) : checkedBehaviors.length > 0 ?
                <Text style={[styles.noBehaviors, { color: theme.mutedText }]}>
                    Answer the following questions about the behavior you selected:
                </Text> : null
            }

            {selectedBehavior &&
                ([0, 1, 2] as const).map((answerIndex) => (
                    <View
                        key={answerIndex}
                        ref={(answerField) => {
                            answerFieldRefs.current[answerIndex] = answerField;
                        }}
                        onLayout={() =>
                            onAnswerLayout(
                                answerFieldRefs.current[answerIndex] ?? null,
                            )
                        }
                        style={styles.answerField}
                    >
                        <Text
                            style={[
                                styles.questionLabel,
                                { color: theme.text },
                            ]}
                        >
                            {answerIndex + 1}: {F_QUESTIONS[answerIndex]}
                        </Text>
                        <Controller
                            control={control}
                            name={`levelResponses.${level}.answers.${answerIndex}`}
                            render={({ field }) => (
                                <GrowingTextInput
                                    value={field.value}
                                    onChangeText={field.onChange}
                                    onBlur={field.onBlur}
                                    onFocus={() =>
                                        onAnswerFocus(
                                            answerFieldRefs.current[answerIndex],
                                        )
                                    }
                                />
                            )}
                        />
                    </View>
                ))}
        </View>
    );
}