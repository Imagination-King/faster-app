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
import { levelOptions } from "../data/levelOptions";
import { styles } from "../styles/formStyles";
import { EntryFormValues } from "../types/entry";
import { GrowingTextInput } from "./textInput";

export function LevelQuestions({
    control,
    level,
    checkedOptions,
    onAnswerFocus,
    onAnswerLayout,
}: {
    control: ReturnType<typeof useForm<EntryFormValues>>["control"];
    level: string;
    checkedOptions: (typeof levelOptions)[number][];
    onAnswerFocus: (answerField: View | null) => void;
    onAnswerLayout: (answerField: View | null) => void;
}) {
    const answerFieldRefs = useRef<Record<number, View | null>>({});
    const selectedOptions = useWatch({
        control,
        name: `levelResponses.${level}.selectedOptions`,
    });
    const selectedOption =
        Array.isArray(selectedOptions) &&
        selectedOptions.some((value) =>
            checkedOptions.some((option) => option.value === value),
        );

    return (
        // Most Powerful Behavior prompt don't appear until any behavior is checked
        <View style={styles.questions}>
            {checkedOptions.length === 0 ? (
                <Text style={styles.noOptions}>
                    Option unavailable - No behaviors selected
                </Text>
            ) : (
                <>
                    <Text style={styles.questionLabel}>Most Powerful Behavior</Text>
                    <Controller
                        control={control}
                        name={`levelResponses.${level}.selectedOptions`}
                        render={({ field }) => {
                            const selectedOption = Array.isArray(field.value)
                                ? field.value.find((value) =>
                                    checkedOptions.some((option) => option.value === value),
                                ) ?? ""
                                : "";

                            // Selected behaviors from current level appear in Picker
                            return (
                                <Picker
                                    selectedValue={selectedOption}
                                    mode="dropdown"
                                    onValueChange={(value: string) =>
                                        field.onChange(value ? [value] : [])
                                    }
                                    style={styles.selector}
                                >
                                    <Picker.Item label="Choose a behavior..." value="" />
                                    {checkedOptions.map((option) => (
                                        <Picker.Item
                                            key={option.value}
                                            label={option.label}
                                            value={option.value}
                                        />
                                    ))}
                                </Picker>
                            );
                        }}
                    />
                </>
            )}

            {/* Digging Deeper Questions don't appear until a behavior is selected */}
            {checkedOptions.length > 0 && !selectedOption ? (
                <Text style={styles.noOptions}>
                    Care to dig deeper? Choose one behavior listed above that resonates with you the most, and answer the questions that appear here.
                </Text>
            ) : checkedOptions.length > 0 ?
                <Text style={styles.noOptions}>
                    Answer the following questions about the behavior you selected:
                </Text> : null
            }

            {selectedOption &&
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
                        <Text style={styles.questionLabel}>
                            {answerIndex === 0
                                ? "1: How does this affect you? How does it make you feel in the moment?"
                                : answerIndex === 1
                                    ? "2: How does this affect the important people in your life?"
                                    : "3: Why do you do this? How does it benefit you?"}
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