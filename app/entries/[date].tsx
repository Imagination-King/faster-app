import { formatDate } from "@/utils/dateFormatting";
import { toFormValues, toStoredEntry } from "@/utils/entryNormalization";
import { getEntry, saveEntry } from "@/utils/entryStorage";
import { Ionicons } from "@expo/vector-icons";
import { useHeaderHeight } from "@react-navigation/elements";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  Text,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EntryFormPages } from "../../components/EntryFormPages";
import { FormLayoutDialog } from "../../components/FormLayoutDialog";
import { useSettings } from "../../hooks/useSettings";
import { styles } from "../../styles/formStyles";
import {
  createEmptyLevelResponses,
  EntryFormValues,
} from "../../types/entry";

export default function EntryForm() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { date } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();
  const {
    settings,
    theme,
    isLoading: areSettingsLoading,
    updateFormLayout,
  } = useSettings();
  const { control, handleSubmit, reset } = useForm<EntryFormValues>({
    mode: "all",
    defaultValues: {
      checkboxGroup: [],
      levelResponses: createEmptyLevelResponses(),
    },
  });
  const [isEntryLoading, setIsEntryLoading] = useState(true);
  const [isFormLayoutDialogVisible, setIsFormLayoutDialogVisible] =
    useState(false);
  const formLayout = settings.formLayout;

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

  // Save the form on submission.
  const onSubmit = useCallback<SubmitHandler<EntryFormValues>>(
    async (data) => {
      try {
        const newEntry = toStoredEntry(data);
        await saveEntry(date as string, newEntry);
        console.log("Submitted:", data);
        router.back();
      } catch (error) {
        console.error("Error saving entry:", error);
      }
    },
    [date, router],
  );

  // this could be done inside useLayoutEffect but this way prevents unnecessary re-renders
  const submitButton = useCallback(() => {
    handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  const openFormLayoutDialog = useCallback(() => {
    setIsFormLayoutDialogVisible(true);
  }, []);

  // Header configuration with dynamic title and buttons
  useLayoutEffect(() => {
    navigation.setOptions({
      title: date ? `Edit Entry - ${formatDate(date as string)}` : "New Entry",
      headerRight: () => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Pressable
            onPress={submitButton}
            disabled={areSettingsLoading || isEntryLoading}
            style={{ paddingHorizontal: 12 }}
          >
            <Text style={{ color: theme.accent, fontWeight: "bold" }}>
              Save
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change form layout"
            onPress={openFormLayoutDialog}
            disabled={areSettingsLoading || isEntryLoading}
            style={{ paddingHorizontal: 8, paddingVertical: 8 }}
          >
            <Ionicons name="settings-outline" size={22} color={theme.text} />
          </Pressable>
        </View>
      ),
    });
  }, [
    areSettingsLoading,
    date,
    isEntryLoading,
    navigation,
    openFormLayoutDialog,
    submitButton,
    theme.accent,
    theme.text,
  ]);

  if (areSettingsLoading || isEntryLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          {
            paddingBottom: insets.bottom,
            backgroundColor: theme.background,
          },
        ]}
      >
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.secondaryText }]}>
          Loading entry...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={"padding"}
      keyboardVerticalOffset={0}
      onLayout={({ nativeEvent }) => {
        if (__DEV__) {
          const { x, y, width, height } = nativeEvent.layout;
          console.log("[EntryForm] KeyboardAvoidingView layout", {
            x,
            y,
            width,
            height,
          });
        }
      }}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      <EntryFormPages
        control={control}
        formLayout={formLayout}
        levelColors={settings.levelColors}
        theme={theme}
        onSave={submitButton}
      />
      <FormLayoutDialog
        visible={isFormLayoutDialogVisible}
        selectedLayout={formLayout}
        onClose={() => setIsFormLayoutDialogVisible(false)}
        onSelect={updateFormLayout}
      />
    </KeyboardAvoidingView>
  );
}




