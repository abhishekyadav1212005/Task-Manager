import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import { findCategory, priorityMeta, taskDueLabel } from '@/utils/task-utils';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = useTaskStore((state) => state.tasks.find((item) => item.id === id));
  const categories = useTaskStore((state) => state.categories);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const deleteTask = useTaskStore((state) => state.deleteTask);

  if (!task) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Ionicons color={palette.textSecondary} name="alert-circle-outline" size={34} />
          <Text style={styles.notFoundTitle}>Task not found</Text>
          <Pressable onPress={() => router.replace('/tasks')} style={styles.backLink}><Text style={styles.backLinkText}>Back to tasks</Text></Pressable>
        </View>
      </Screen>
    );
  }

  const category = findCategory(categories, task.categoryId);
  const priority = priorityMeta[task.priority];
  const complete = task.status === 'completed';
  const removeTask = () => Alert.alert('Delete this task?', 'This removes it from your local development workspace.', [
    { text: 'Keep task', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { deleteTask(task.id); router.replace('/tasks'); } },
  ]);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Go back" hitSlop={8} onPress={() => router.back()} style={styles.headerButton}><Ionicons color={palette.text} name="chevron-back" size={22} /></Pressable>
        <Text style={styles.headerTitle}>Task details</Text>
        <Pressable accessibilityLabel="Delete task" hitSlop={8} onPress={removeTask} style={styles.headerButton}><Ionicons color={palette.danger} name="trash-outline" size={19} /></Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topLine}>
          <View style={[styles.categoryPill, { backgroundColor: `${category.color}18` }]}><View style={[styles.categoryDot, { backgroundColor: category.color }]} /><Text style={[styles.categoryText, { color: category.color }]}>{category.name}</Text></View>
          <View style={[styles.priorityPill, { backgroundColor: priority.background }]}><Text style={[styles.priorityText, { color: priority.color }]}>{priority.label} priority</Text></View>
        </View>
        <Text style={[styles.title, complete && styles.titleComplete]}>{task.title}</Text>
        {task.description ? <Text style={styles.description}>{task.description}</Text> : <Text style={styles.noDescription}>No notes added to this task.</Text>}

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Ionicons color={palette.primary} name="calendar-outline" size={18} /></View>
            <View><Text style={styles.infoLabel}>Deadline</Text><Text style={styles.infoValue}>{taskDueLabel(task)}</Text></View>
          </View>
          <View style={styles.infoBorder} />
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Ionicons color={palette.primary} name="time-outline" size={18} /></View>
            <View><Text style={styles.infoLabel}>Created</Text><Text style={styles.infoValue}>{format(parseISO(task.createdAt), 'd MMMM yyyy')}</Text></View>
          </View>
        </View>

        <View style={[styles.statusCard, complete && styles.statusCardComplete]}>
          <Ionicons color={complete ? palette.success : palette.primary} name={complete ? 'checkmark-circle' : 'ellipse-outline'} size={23} />
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>{complete ? 'This task is complete' : 'Keep the momentum going'}</Text>
            <Text style={styles.statusText}>{complete ? 'You can reopen it if more work comes up.' : 'Mark it done whenever you finish.'}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable onPress={() => toggleTaskCompletion(task.id)} style={({ pressed }) => [styles.completeButton, complete && styles.reopenButton, pressed && styles.pressed]}>
          <Ionicons color={palette.surface} name={complete ? 'refresh-outline' : 'checkmark'} size={19} />
          <Text style={styles.completeButtonText}>{complete ? 'Reopen task' : 'Mark as complete'}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', minHeight: 56, paddingHorizontal: 20 },
  headerButton: { alignItems: 'center', backgroundColor: palette.surface, borderRadius: 16, height: 36, justifyContent: 'center', width: 36 },
  headerTitle: { color: palette.text, fontSize: 16, fontWeight: '800' },
  content: { padding: 20, paddingTop: 17 },
  topLine: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryPill: { alignItems: 'center', borderRadius: Radius.pill, flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 7 },
  categoryDot: { borderRadius: 4, height: 7, marginRight: 6, width: 7 },
  categoryText: { fontSize: 11, fontWeight: '800' },
  priorityPill: { borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 7 },
  priorityText: { fontSize: 11, fontWeight: '800' },
  title: { color: palette.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.8, lineHeight: 34, marginTop: 17 },
  titleComplete: { color: palette.textSecondary, textDecorationLine: 'line-through' },
  description: { color: palette.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 11 },
  noDescription: { color: '#AAA8B6', fontSize: 14, fontStyle: 'italic', marginTop: 11 },
  infoCard: { backgroundColor: palette.surface, borderRadius: Radius.lg, marginTop: 27, padding: 16, ...Shadow },
  infoRow: { alignItems: 'center', flexDirection: 'row' },
  infoIcon: { alignItems: 'center', backgroundColor: palette.lavender, borderRadius: 11, height: 38, justifyContent: 'center', marginRight: 12, width: 38 },
  infoLabel: { color: palette.textSecondary, fontSize: 11, fontWeight: '700' },
  infoValue: { color: palette.text, fontSize: 13, fontWeight: '800', marginTop: 3 },
  infoBorder: { backgroundColor: palette.border, height: 1, marginVertical: 14 },
  statusCard: { alignItems: 'flex-start', backgroundColor: palette.lavender, borderRadius: Radius.md, flexDirection: 'row', marginTop: 20, padding: 15 },
  statusCardComplete: { backgroundColor: palette.successSoft },
  statusCopy: { flex: 1, marginLeft: 10 },
  statusTitle: { color: palette.text, fontSize: 14, fontWeight: '800' },
  statusText: { color: palette.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 3 },
  footer: { backgroundColor: palette.background, borderTopColor: palette.border, borderTopWidth: 1, padding: 16 },
  completeButton: { alignItems: 'center', backgroundColor: palette.success, borderRadius: Radius.md, flexDirection: 'row', gap: 8, height: 54, justifyContent: 'center' },
  reopenButton: { backgroundColor: palette.primary },
  pressed: { opacity: 0.85 },
  completeButtonText: { color: palette.surface, fontSize: 15, fontWeight: '800' },
  notFound: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 30 },
  notFoundTitle: { color: palette.text, fontSize: 18, fontWeight: '800', marginTop: 12 },
  backLink: { marginTop: 14, padding: 8 },
  backLinkText: { color: palette.primary, fontSize: 14, fontWeight: '800' },
});
