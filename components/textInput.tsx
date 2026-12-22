import React, { useState } from "react";
import { TextInput } from "react-native";
import { styles } from "../styles/formStyles";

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
            style={[styles.answerInput, { height }]}
        />
    );
}