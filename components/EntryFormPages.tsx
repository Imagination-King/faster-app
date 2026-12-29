import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { levelBehaviors } from "../data/levelBehaviors";
import { useOrientation } from "../hooks/useOrientation";
import type { AppTheme, FormLayout, LevelColors } from "../hooks/useSettings";
import { styles } from "../styles/formStyles";
import type { EntryFormValues } from "../types/entry";
import { CheckboxGroup } from "./CheckboxGroup";
import { LevelQuestions } from "./levelQuestions";

const ANSWER_FIELD_CLEARANCE = 25;
const MIN_SCROLL_ADJUST = 10;

type EntryFormPagesProps = {
  control: Control<EntryFormValues>;
  formLayout: FormLayout;
  levelColors: LevelColors;
  theme: AppTheme;
  onSave: () => void;
};

export function EntryFormPages({
  control,
  formLayout,
  levelColors,
  theme,
  onSave,
}: EntryFormPagesProps) {
  const insets = useSafeAreaInsets();
  const orientation = useOrientation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const scrollViewportRef = useRef<View | null>(null);
  const scrollViewRef = useRef<ScrollView | null>(null);
  const scrollOffset = useRef(0);
  const focusedAnswerField = useRef<View | null>(null);
  const isKeyboardVisibleRef = useRef(false);
  const selectedBehaviors = useWatch({ control, name: "checkboxGroup" }) ?? [];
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

  const scrollFocusedAnswerIntoView = useCallback(() => {
    const scrollViewport = scrollViewportRef.current;
    const scrollView = scrollViewRef.current;
    const answerField = focusedAnswerField.current;

    if (!scrollViewport || !scrollView || !answerField) return;

    scrollViewport.measureInWindow(
      (_scrollX, scrollY, _scrollWidth, scrollHeight) => {
        answerField.measureInWindow(
          (_fieldX, fieldY, _fieldWidth, fieldHeight) => {
            const visibleTop = scrollY + ANSWER_FIELD_CLEARANCE;
            const visibleBottom = scrollY + scrollHeight - ANSWER_FIELD_CLEARANCE;
            const fieldBottom = fieldY + fieldHeight;
            let scrollDelta = 0;

            if (fieldBottom > visibleBottom) {
              scrollDelta = fieldBottom - visibleBottom;
            } else if (fieldY < visibleTop) {
              scrollDelta = fieldY - visibleTop;
            }

            if (Math.abs(scrollDelta) > MIN_SCROLL_ADJUST) {
              scrollView.scrollTo({
                y: Math.max(0, scrollOffset.current + scrollDelta),
                animated: false,
              });
            }
          },
        );
      },
    );
  }, []);

  const handleAnswerFocus = useCallback(
    (answerField: View | null) => {
      focusedAnswerField.current = answerField;

      if (isKeyboardVisibleRef.current) {
        requestAnimationFrame(scrollFocusedAnswerIntoView);
      }
    },
    [scrollFocusedAnswerIntoView],
  );

  const handleAnswerLayout = useCallback(
    (answerField: View | null) => {
      if (
        answerField &&
        answerField === focusedAnswerField.current &&
        isKeyboardVisibleRef.current
      ) {
        requestAnimationFrame(scrollFocusedAnswerIntoView);
      }
    },
    [scrollFocusedAnswerIntoView],
  );

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", (event) => {
      if (__DEV__) {
        console.log("[EntryForm] keyboardDidShow", {
          height: event.endCoordinates.height,
          screenY: event.endCoordinates.screenY,
          bottomInset: insets.bottom,
        });
      }
      isKeyboardVisibleRef.current = true;
      setIsKeyboardVisible(true);
      requestAnimationFrame(scrollFocusedAnswerIntoView);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      if (__DEV__) {
        console.log("[EntryForm] keyboardDidHide", {
          bottomInset: insets.bottom,
        });
      }
      isKeyboardVisibleRef.current = false;
      focusedAnswerField.current = null;
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [insets.bottom, scrollFocusedAnswerIntoView]);

  const renderLevelQuestions = (level: string) => (
    <LevelQuestions
      key={level}
      control={control}
      level={level}
      checkedBehaviors={levelBehaviors.filter(
        (behavior) =>
          behavior.level === level && selectedBehaviors.includes(behavior.value),
      )}
      onAnswerFocus={handleAnswerFocus}
      onAnswerLayout={handleAnswerLayout}
    />
  );

  return (
    <>
      <View ref={scrollViewportRef} style={styles.container}>
        <ScrollView
          ref={scrollViewRef}
          key={`${formLayout}-${pageIndex}`}
          onLayout={() => {
            if (isKeyboardVisibleRef.current) {
              requestAnimationFrame(scrollFocusedAnswerIntoView);
            }
          }}
          onScroll={(event) => {
            scrollOffset.current = event.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          style={[
            styles.container,
            { backgroundColor: theme.background },
            orientation === "landscape" && styles.landscapeContainer,
          ]}
          contentContainerStyle={[
            styles.contentContainer,
            { flexGrow: 1, paddingBottom: 16 },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Text style={[styles.formTitle, { color: theme.text }]}>
            FASTER Scale
          </Text>

          {formLayout === "single-page" && (
            <CheckboxGroup
              control={control}
              name="checkboxGroup"
              label="Pick at least 1"
              behaviors={levelBehaviors}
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
                behaviors={levelBehaviors}
                row
              />
            ) : (
              <View>
                <Text style={[styles.pageTitle, { color: theme.text }]}>
                  Questions for each level
                </Text>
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
              behaviors={levelBehaviors.filter(
                (behavior) => behavior.level === currentLevel,
              )}
              row
              renderSectionFooter={renderLevelQuestions}
            />
          )}
        </ScrollView>
      </View>

      <View
        style={[
          styles.navigationFooter,
          {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
            paddingBottom: isKeyboardVisible
              ? 8
              : Math.max(insets.bottom, 8),
          },
        ]}
      >
        {pageCount > 1 && (
          <Text style={[styles.pageIndicator, { color: theme.secondaryText }]}>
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
