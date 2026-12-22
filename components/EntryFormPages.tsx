import React, { useEffect, useState } from "react";
import type { Control } from "react-hook-form";
import { useWatch } from "react-hook-form";
import {
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LEVEL_LABELS, ORDER } from "../constants/levels";
import { levelOptions } from "../data/levelOptions";
import { useOrientation } from "../hooks/useOrientation";
import type { FormLayout, LevelColors } from "../hooks/useSettings";
import { styles } from "../styles/formStyles";
import type { EntryFormValues } from "../types/entry";
import { CheckboxGroup } from "./CheckboxGroup";
import { LevelQuestions } from "./levelQuestions";

type EntryFormPagesProps = {
  control: Control<EntryFormValues>;
  formLayout: FormLayout;
  levelColors: LevelColors;
  onSave: () => void;
};

export function EntryFormPages({
  control,
  formLayout,
  levelColors,
  onSave,
}: EntryFormPagesProps) {
  const insets = useSafeAreaInsets();
  const orientation = useOrientation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const selectedOptions = useWatch({ control, name: "checkboxGroup" }) ?? [];
  const pageCount =
    formLayout === "level-pages"
      ? ORDER.length
      : formLayout === "questions-page"
        ? 2
        : 1;
  const currentLevel =
    formLayout === "level-pages" ? ORDER[pageIndex] : undefined;

  const getPageLabel = (index: number) =>
    formLayout === "questions-page"
      ? index === 0
        ? "Checkboxes"
        : "Questions"
      : LEVEL_LABELS[ORDER[index]] ?? "Level";

  useEffect(() => {
    setPageIndex(0);
  }, [formLayout]);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", (event) => {
      if (__DEV__) {
        console.log("[EntryForm] keyboardDidShow", {
          height: event.endCoordinates.height,
          screenY: event.endCoordinates.screenY,
          bottomInset: insets.bottom,
        });
      }
      setIsKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      if (__DEV__) {
        console.log("[EntryForm] keyboardDidHide", {
          bottomInset: insets.bottom,
        });
      }
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [insets.bottom]);

  const renderLevelQuestions = (level: string) => (
    <LevelQuestions
      key={level}
      control={control}
      level={level}
      checkedOptions={levelOptions.filter(
        (option) =>
          option.level === level && selectedOptions.includes(option.value),
      )}
    />
  );

  return (
    <>
      <ScrollView
        key={`${formLayout}-${pageIndex}`}
        style={[
          styles.container,
          orientation === "landscape" && styles.landscapeContainer,
        ]}
        contentContainerStyle={[
          styles.contentContainer,
          { flexGrow: 1, paddingBottom: 16 },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.formTitle}>FASTER Scale</Text>

        {formLayout === "single-page" && (
          <CheckboxGroup
            control={control}
            name="checkboxGroup"
            label="Pick at least 1"
            options={levelOptions}
            row
            renderSectionFooter={renderLevelQuestions}
          />
        )}

        {formLayout === "questions-page" &&
          (pageIndex === 0 ? (
            <CheckboxGroup
              control={control}
              name="checkboxGroup"
              label="Pick at least 1"
              options={levelOptions}
              row
            />
          ) : (
            <View>
              <Text style={styles.pageTitle}>Questions for each level</Text>
              {ORDER.map((level) => (
                <View key={level} style={styles.questionsPageSection}>
                  <Text
                    style={[
                      styles.questionsPageLevel,
                      { color: levelColors[level] },
                    ]}
                  >
                    {LEVEL_LABELS[level]}
                  </Text>
                  {renderLevelQuestions(level)}
                </View>
              ))}
            </View>
          ))}

        {formLayout === "level-pages" && currentLevel && (
          <CheckboxGroup
            control={control}
            name="checkboxGroup"
            label="Pick at least 1"
            options={levelOptions.filter(
              (option) => option.level === currentLevel,
            )}
            row
            renderSectionFooter={renderLevelQuestions}
          />
        )}
      </ScrollView>

      <View
        style={[
          styles.navigationFooter,
          {
            paddingBottom: isKeyboardVisible
              ? 8
              : Math.max(insets.bottom, 8),
          },
        ]}
      >
        {pageCount > 1 && (
          <Text style={styles.pageIndicator}>
            {formLayout === "level-pages"
              ? `${LEVEL_LABELS[currentLevel ?? ""]} (${pageIndex + 1} of ${pageCount})`
              : getPageLabel(pageIndex)}
          </Text>
        )}
        <View style={styles.pageNavigation}>
          {pageCount > 1 ? (
            <Pressable
              disabled={pageIndex === 0}
              onPress={() => setPageIndex((index) => index - 1)}
              style={[
                styles.pageButton,
                pageIndex === 0 && styles.disabledPageButton,
              ]}
            >
              <Text style={styles.pageButtonText} numberOfLines={2}>
                {pageIndex === 0
                  ? "Previous"
                  : `← ${getPageLabel(pageIndex - 1)}`}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.pageButtonSpacer} />
          )}
          <Pressable
            onPress={onSave}
            style={[styles.pageButton, styles.savePageButton]}
          >
            <Text style={styles.pageButtonText}>Save</Text>
          </Pressable>
          {pageCount > 1 ? (
            <Pressable
              disabled={pageIndex === pageCount - 1}
              onPress={() => setPageIndex((index) => index + 1)}
              style={[
                styles.pageButton,
                pageIndex === pageCount - 1 && styles.disabledPageButton,
              ]}
            >
              <Text style={styles.pageButtonText} numberOfLines={2}>
                {pageIndex === pageCount - 1
                  ? "Last page"
                  : `${getPageLabel(pageIndex + 1)} →`}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.pageButtonSpacer} />
          )}
        </View>
      </View>
    </>
  );
}
