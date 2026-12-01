import { Ionicons } from '@expo/vector-icons';
import { addDays, format, isValid, parseISO } from 'date-fns';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { palette } from '@/constants/colors';
import { Radius } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import type { TaskPriority } from '@/types/task';
import { priorityMeta } from '@/utils/task-utils';

type DueOption = 'today' | 'tomorrow' | 'custom' | 'none';

const priorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

function resolveInitialDue(paramDate: string | undefined): { option: DueOption; customDate: string | null } {
  if (!paramDate) return { option: 'today', customDate: null };
  const parsed = parseISO(paramDate);
  if (!isValid(parsed)) return { option: 'today', customDate: null };
  const todayKey = format(new Date(), 'yyyy-MM-dd');
  const tomorrowKey = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  if (paramDate === todayKey) return { option: 'today', customDate: null };
  if (paramDate === tomorrowKey) return { option: 'tomorrow', customDate: null };
  return { option: 'custom', customDate: paramDate };
}

export default function NewTaskScreen() {
  const { date: dateParam } = useLocalSearchParams<{ date?: string }>();
  const initialDue = resolveInitialDue(typeof dateParam === 'string' ? dateParam : undefined);
  const addTask = useTaskStore((state) => state.addTask);
  const categories = useTaskStore((state) => state.categories);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('work');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueOption, setDueOption] = useState<DueOption>(initialDue.option);
  const [error, setError] = useState('');

  const dueOptions: { label: string; value: DueOption }[] = [
    { label: 'Today', value: 'today' },
    { label: 'Tomorrow', value: 'tomorrow' },
    ...(initialDue.customDate
      ? [{ label: format(parseISO(initialDue.customDate), 'd MMM'), value: 'custom' as const }]
      : []),
    { label: 'No date', value: 'none' },
  ];

  const saveTask = () => {
    if (!title.trim()) {
      setError('A task title helps you stay focused.');
      return;
    }
    let dueDate: string | null = null;
    if (dueOption === 'today') {
      dueDate = format(new Date(), 'yyyy-MM-dd');
    } else if (dueOption === 'tomorrow') {
      dueDate = format(addDays(new Date(), 1), 'yyyy-MM-dd');
    } else if (dueOption === 'custom') {
      dueDate = initialDue.customDate;
    }
    addTask({
      title,
      description,
      categoryId,
      priority,
      dueDate,
      dueTime: null,
      tags: [],
    });
    router.back();
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Close" hitSlop={8} onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons color={palette.text} name="close" size={22} />
        </Pressable>
        <Text style={styles.headerTitle}>New task</Text>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>WHAT NEEDS TO BE DONE?</Text>
        <TextInput
          autoFocus
          maxLength={120}
          onChangeText={(value) => { setTitle(value); setError(''); }}
          placeholder="e.g. Prepare the presentation"
          placeholderTextColor="#AAA8B6"
          returnKeyType="next"
          style={[styles.titleInput, error && styles.inputError]}
          value={title}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={[styles.label, styles.sectionLabel]}>NOTES</Text>
        <TextInput
          multiline
          onChangeText={setDescription}
          placeholder="Add a little context (optional)"
          placeholderTextColor="#AAA8B6"
          style={styles.notesInput}
          textAlignVertical="top"
          value={description}
        />

        <Text style={[styles.label, styles.sectionLabel]}>CATEGORY</Text>
        <View style={styles.chipWrap}>
          {categories.map((category) => {
            const selected = category.id === categoryId;
            return (
              <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.categoryChip, selected && { backgroundColor: category.color, borderColor: category.color }]}>
                <View style={[styles.categoryDot, { backgroundColor: selected ? palette.surface : category.color }]} />
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{category.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, styles.sectionLabel]}>PRIORITY</Text>
        <View style={styles.priorityRow}>
          {priorities.map((option) => {
            const selected = option === priority;
            const meta = priorityMeta[option];
            return (
              <Pressable key={option} onPress={() => setPriority(option)} style={[styles.priorityOption, selected && { backgroundColor: meta.background, borderColor: meta.color }]}>
                <View style={[styles.priorityDot, { backgroundColor: meta.color }]} />
                <Text style={[styles.priorityText, selected && { color: meta.color }]}>{meta.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, styles.sectionLabel]}>DUE DATE</Text>
        <View style={styles.dueRow}>
          {dueOptions.map((option) => {
            const selected = option.value === dueOption;
            return (
              <Pressable key={option.value} onPress={() => setDueOption(option.value)} style={[styles.dueOption, selected && styles.dueOptionSelected]}>
                <Text style={[styles.dueText, selected && styles.dueTextSelected]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable accessibilityRole="button" onPress={saveTask} style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}>
          <Text style={styles.saveText}>Create task</Text>
          <Ionicons color={palette.surface} name="arrow-forward" size={18} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', minHeight: 56, paddingHorizontal: 20 },
  closeButton: { alignItems: 'center', backgroundColor: palette.surface, borderRadius: 16, height: 36, justifyContent: 'center', width: 36 },
  headerTitle: { color: palette.text, fontSize: 16, fontWeight: '800' },
  headerSpacer: { width: 36 },
  content: { padding: 20, paddingTop: 16 },
  label: { color: palette.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  sectionLabel: { marginTop: 25 },
  titleInput: { backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.md, borderWidth: 1, color: palette.text, fontSize: 17, fontWeight: '700', marginTop: 9, minHeight: 58, paddingHorizontal: 15 },
  inputError: { borderColor: palette.danger },
  error: { color: palette.danger, fontSize: 12, fontWeight: '600', marginTop: 6 },
  notesInput: { backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.md, borderWidth: 1, color: palette.text, fontSize: 14, lineHeight: 20, marginTop: 9, minHeight: 95, padding: 14 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  categoryChip: { alignItems: 'center', backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.pill, borderWidth: 1, flexDirection: 'row', paddingHorizontal: 11, paddingVertical: 8 },
  categoryDot: { borderRadius: 4, height: 7, marginRight: 6, width: 7 },
  chipText: { color: palette.textSecondary, fontSize: 12, fontWeight: '700' },
  chipTextSelected: { color: palette.surface },
  priorityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  priorityOption: { alignItems: 'center', backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.pill, borderWidth: 1, flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 8 },
  priorityDot: { borderRadius: 4, height: 7, marginRight: 6, width: 7 },
  priorityText: { color: palette.textSecondary, fontSize: 12, fontWeight: '700' },
  dueRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  dueOption: { alignItems: 'center', backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.pill, borderWidth: 1, flex: 1, paddingVertical: 10 },
  dueOptionSelected: { backgroundColor: palette.lavender, borderColor: palette.primary },
  dueText: { color: palette.textSecondary, fontSize: 12, fontWeight: '700' },
  dueTextSelected: { color: palette.primary },
  footer: { backgroundColor: palette.background, borderTopColor: palette.border, borderTopWidth: 1, padding: 16 },
  saveButton: { alignItems: 'center', backgroundColor: palette.primary, borderRadius: Radius.md, flexDirection: 'row', gap: 8, height: 54, justifyContent: 'center' },
  saveButtonPressed: { backgroundColor: palette.primaryPressed },
  saveText: { color: palette.surface, fontSize: 15, fontWeight: '800' },
});
