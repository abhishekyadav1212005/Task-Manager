import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';
import type { Category, Task } from '@/types/task';
import { priorityMeta, taskDueLabel } from '@/utils/task-utils';

interface TaskCardProps {
  task: Task;
  category: Category;
  onPress: () => void;
  onToggle: () => void;
}

export function TaskCard({ task, category, onPress, onToggle }: TaskCardProps) {
  const isComplete = task.status === 'completed';
  const priority = priorityMeta[task.priority];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open task ${task.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isComplete }}
        accessibilityLabel={`${isComplete ? 'Reopen' : 'Complete'} ${task.title}`}
        hitSlop={8}
        onPress={(event) => {
          event.stopPropagation();
          onToggle();
        }}
        style={[styles.checkbox, isComplete && styles.checkboxComplete]}>
        {isComplete ? <Ionicons color={palette.surface} name="checkmark" size={14} /> : null}
      </Pressable>
      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.title, isComplete && styles.titleComplete]}>
          {task.title}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
          <Text style={styles.metaText}>{category.name}</Text>
          <Text style={styles.metaDivider}>•</Text>
          <Ionicons color={palette.textSecondary} name="calendar-outline" size={13} />
          <Text style={styles.metaText}>{taskDueLabel(task)}</Text>
        </View>
      </View>
      <View style={[styles.priority, { backgroundColor: priority.background }]}>
        <Text style={[styles.priorityText, { color: priority.color }]}>{priority.label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: Radius.md,
    flexDirection: 'row',
    minHeight: 78,
    paddingHorizontal: 14,
    paddingVertical: 13,
    ...Shadow,
  },
  pressed: { opacity: 0.78 },
  checkbox: {
    alignItems: 'center',
    borderColor: '#CAC8D5',
    borderRadius: 9,
    borderWidth: 1.5,
    height: 22,
    justifyContent: 'center',
    marginRight: 12,
    width: 22,
  },
  checkboxComplete: { backgroundColor: palette.success, borderColor: palette.success },
  body: { flex: 1, minWidth: 0 },
  title: { color: palette.text, fontSize: 15, fontWeight: '700', letterSpacing: -0.15 },
  titleComplete: { color: palette.textSecondary, textDecorationLine: 'line-through' },
  metaRow: { alignItems: 'center', flexDirection: 'row', gap: 5, marginTop: 7 },
  categoryDot: { borderRadius: 4, height: 7, width: 7 },
  metaText: { color: palette.textSecondary, fontSize: 11, fontWeight: '600' },
  metaDivider: { color: '#C6C4D0', fontSize: 12 },
  priority: { borderRadius: Radius.pill, marginLeft: 8, paddingHorizontal: 8, paddingVertical: 5 },
  priorityText: { fontSize: 10, fontWeight: '800' },
});
