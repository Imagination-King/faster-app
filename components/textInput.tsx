import React, { useState } from "react";
import { TextInput } from "react-native";
import { styles } from "../styles/formStyles";
import { useSettings } from "../hooks/useSettings";

export function GrowingTextInput({
    value,
    onChangeText,
    onBlur,
    onFocus,
}: {
    value: string;
    onChangeText: (value: string) => void;
    onBlur: () => void;
    onFocus: () => void;
}) {
    const [height, setHeight] = useState(60);
    const { theme } = useSettings();

    return (
        <TextInput
            multiline
            numberOfLines={2}
            scrollEnabled={false}
            value={value}
            onChangeText={onChangeText}
            onBlur={onBlur}
            onFocus={onFocus}
            onContentSizeChange={(event) =>
                setHeight(Math.max(60, event.nativeEvent.contentSize.height))
            }
            placeholder="Short answer"
            placeholderTextColor={theme.mutedText}
            style={[
                styles.answerInput,
                {
                    height,
                    backgroundColor: theme.inputBackground,
                    color: theme.text,
                    borderColor: theme.border,
                },
            ]}
        />
    );
}