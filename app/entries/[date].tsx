import { formatDate } from "@/utils/dateFormatting";
import { toFormValues, toStoredEntry } from "@/utils/entryNormalization";
import { getEntry, saveEntry } from "@/utils/entryStorage";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import {
  SubmitHandler,
  useForm,
  useWatch
} from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckboxGroup } from "../../components/CheckboxGroup";
import { LevelQuestions } from "../../components/levelQuestions";
import { LEVEL_LABELS, ORDER } from "../../constants/levels";
import { levelOptions } from "../../data/levelOptions";
import { useOrientation } from "../../hooks/useOrientation";
import { useSettings } from "../../hooks/useSettings";
import { styles } from "../../styles/formStyles";
import {
  createEmptyLevelResponses,
  EntryFormValues
} from "../../types/entry";

export default function EntryForm() {
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();
  const orientation = useOrientation();
  const { settings, isLoading: areSettingsLoading } = useSettings();
  const { control, handleSubmit, reset } = useForm<EntryFormValues>({
    mode: "all",
    defaultValues: {
      checkboxGroup: [],
      levelResponses: createEmptyLevelResponses(),
    },
  });
  const [pageIndex, setPageIndex] = useState(0);
  const [isEntryLoading, setIsEntryLoading] = useState(true);
  const selectedOptions = useWatch({ control, name: "checkboxGroup" }) ?? [];
  const formLayout = settings.formLayout;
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
    let isCurrent = true;

    async function loadData() {
      setIsEntryLoading(true);
      try {
        if (!date) return;

        const existingEntry = await getEntry(date as string);
        if (existingEntry) {
          // Populate form with existing entry levels
          reset(toFormValues(existingEntry));
        }
      } catch (error) {
        console.error("Error loading entry:", error);
      } finally {
        if (isCurrent) setIsEntryLoading(false);
      }
    }

    loadData();

    return () => {
      isCurrent = false;
    };
  }, [date, reset]);

  // Save data to AsyncStorage on form submission
  const onSubmit: SubmitHandler<EntryFormValues> = async (data) => {
    try {
      const newEntry = toStoredEntry(data);
      await saveEntry(date as string, newEntry);
      console.log("Submitted:", data);
      router.back();
    } catch (error) {
      console.error("Error saving entry:", error);
    }
  };

  // this could be done inside useLayoutEffect but this way prevents unnecessary re-renders
  const submitButton = useCallback(() => {
    handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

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

  // Header configuration with dynamic title and save button
  useLayoutEffect(() => {
    navigation.setOptions({
      title: date ? `Edit Entry - ${formatDate(date as string)}` : "New Entry",
      headerRight: () => (
        <Pressable
          onPress={submitButton}
          disabled={areSettingsLoading || isEntryLoading}
          style={{ paddingHorizontal: 12 }}
        >
          <Text style={{ color: "#007AFF", fontWeight: "bold" }}>
            Save
          </Text>
        </Pressable>
      ),
    });
  }, [areSettingsLoading, date, isEntryLoading, navigation, submitButton]);

  if (areSettingsLoading || isEntryLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingBottom: insets.bottom }]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading entry...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        key={`${formLayout}-${pageIndex}`}
        style={[
          styles.container,
          orientation === "landscape" && styles.landscapeContainer,
        ]}
        contentContainerStyle={[
          styles.contentContainer,
          { flexGrow: 1, paddingBottom: 150 + insets.bottom },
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
                      { color: settings.levelColors[level] },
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
          styles.floatingNavigation,
          { bottom: Math.max(insets.bottom, 8) + 8 },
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
            onPress={handleSubmit(onSubmit)}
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
    </View>
  );
}




