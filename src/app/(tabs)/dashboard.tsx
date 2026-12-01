import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { SectionHeading } from '@/components/common/section-heading';
import { StatCard } from '@/components/dashboard/stat-card';
import { TaskCard } from '@/components/tasks/task-card';
import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import { findCategory, getUserInitial, isTaskDueToday, isTaskOverdue } from '@/utils/task-utils';

export default function DashboardScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const categories = useTaskStore((state) => state.categories);
  const userName = useTaskStore((state) => state.userName);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);

  const summary = useMemo(() => {
    const now = new Date();
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const overdue = tasks.filter((task) => isTaskOverdue(task, now)).length;
    const today = tasks.filter((task) => isTaskDueToday(task, now));
    const completedToday = today.filter((task) => task.status === 'completed').length;
    const dailyProgress = today.length ? Math.round((completedToday / today.length) * 100) : 0;
    const upcoming = tasks
      .filter((task) => task.status !== 'completed' && !isTaskOverdue(task, now) && !isTaskDueToday(task, now))
      .sort((left, right) => (left.dueDate ?? '').localeCompare(right.dueDate ?? ''))
      .slice(0, 2);

    return { completed, dailyProgress, overdue, today, upcoming };
  }, [tasks]);

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const remainingToday = summary.today.filter((task) => task.status !== 'completed').length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text numberOfLines={1} style={styles.greeting}>{greeting}, {userName}</Text>
            <Text style={styles.date}>{format(new Date(), 'EEEE, d MMMM')}</Text>
          </View>
          <Pressable accessibilityLabel="Open settings" onPress={() => router.push('/settings')} style={styles.avatar}>
            <Text style={styles.avatarText}>{getUserInitial(userName)}</Text>
          </Pressable>
        </View>

        <View style={styles.goalCard}>
          <View style={styles.goalCopy}>
            <Text style={styles.goalEyebrow}>TODAY’S FOCUS</Text>
            <Text style={styles.goalTitle}>A little progress{`\n`}every day.</Text>
            <Text style={styles.goalDetail}>{remainingToday} tasks still need your attention.</Text>
          </View>
          <View style={styles.progressRing}>
            <View style={styles.progressRingInner}>
              <Text style={styles.progressNumber}>{summary.dailyProgress}%</Text>
              <Text style={styles.progressLabel}>DONE</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${summary.dailyProgress}%` }]} />
          </View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard accent={palette.primary} icon="layers-outline" label="All tasks" tint={palette.lavender} value={tasks.length} />
          <StatCard accent={palette.success} icon="checkmark-circle-outline" label="Completed" tint={palette.successSoft} value={summary.completed} />
          <StatCard accent={palette.warning} icon="time-outline" label="In progress" tint={palette.warningSoft} value={tasks.filter((task) => task.status !== 'completed').length} />
          <StatCard accent={palette.danger} icon="alert-circle-outline" label="Overdue" tint={palette.dangerSoft} value={summary.overdue} />
        </View>

        <View style={styles.section}>
          <SectionHeading actionLabel="See all" onAction={() => router.push('/tasks')} title="Today’s tasks" />
          {summary.today.length ? (
            <View style={styles.list}>
              {summary.today.map((task) => (
                <TaskCard
                  category={findCategory(categories, task.categoryId)}
                  key={task.id}
                  onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
                  onToggle={() => toggleTaskCompletion(task.id)}
                  task={task}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyToday}>
              <Ionicons color={palette.success} name="sparkles" size={21} />
              <Text style={styles.emptyTodayText}>Your day is clear. Nicely done.</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeading actionLabel="View calendar" onAction={() => router.push('/calendar')} title="Up next" />
          <View style={styles.upcomingCard}>
            {summary.upcoming.length ? summary.upcoming.map((task, index) => (
              <Pressable
                key={task.id}
                onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
                style={[styles.upcomingRow, index > 0 && styles.upcomingRowBorder]}>
                <View style={[styles.upcomingIcon, { backgroundColor: findCategory(categories, task.categoryId).color }]}>
                  <Ionicons color={palette.surface} name="arrow-forward" size={14} />
                </View>
                <View style={styles.upcomingCopy}>
                  <Text numberOfLines={1} style={styles.upcomingTitle}>{task.title}</Text>
                  <Text style={styles.upcomingMeta}>{format(new Date(`${task.dueDate}T12:00:00`), 'EEEE, d MMM')}</Text>
                </View>
                <Ionicons color="#B9B7C6" name="chevron-forward" size={18} />
              </Pressable>
            )) : <Text style={styles.noUpcoming}>No upcoming deadlines yet.</Text>}
          </View>
        </View>
      </ScrollView>

      <Pressable
        accessibilityLabel="Create a new task"
        accessibilityRole="button"
        onPress={() => router.push('/task/new')}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}>
        <Ionicons color={palette.surface} name="add" size={27} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 112, paddingHorizontal: 20, paddingTop: 10 },
  header: { alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'space-between', marginBottom: 23 },
  headerCopy: { flex: 1 },
  greeting: { color: palette.text, fontSize: 25, fontWeight: '800', letterSpacing: -0.7 },
  date: { color: palette.textSecondary, fontSize: 13, fontWeight: '600', marginTop: 5 },
  avatar: { alignItems: 'center', backgroundColor: palette.lavenderStrong, borderRadius: 20, height: 40, justifyContent: 'center', width: 40 },
  avatarText: { color: palette.primary, fontSize: 15, fontWeight: '800' },
  goalCard: { backgroundColor: palette.primary, borderRadius: Radius.xl, minHeight: 185, overflow: 'hidden', padding: 22, ...Shadow },
  goalCopy: { maxWidth: '65%' },
  goalEyebrow: { color: '#DCD9FF', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  goalTitle: { color: palette.surface, fontSize: 23, fontWeight: '800', letterSpacing: -0.6, lineHeight: 29, marginTop: 8 },
  goalDetail: { color: '#E7E5FF', fontSize: 12, fontWeight: '500', lineHeight: 17, marginTop: 9 },
  progressRing: { alignItems: 'center', backgroundColor: '#8F89FF', borderColor: '#B7B3FF', borderRadius: 47, borderWidth: 5, height: 94, justifyContent: 'center', position: 'absolute', right: 20, top: 28, width: 94 },
  progressRingInner: { alignItems: 'center' },
  progressNumber: { color: palette.surface, fontSize: 21, fontWeight: '800', letterSpacing: -0.4 },
  progressLabel: { color: '#E8E6FF', fontSize: 8, fontWeight: '800', letterSpacing: 0.8, marginTop: 1 },
  progressTrack: { backgroundColor: '#827BFF', borderRadius: 99, bottom: 19, height: 5, left: 22, overflow: 'hidden', position: 'absolute', right: 22 },
  progressFill: { backgroundColor: palette.surface, borderRadius: 99, height: '100%' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  section: { marginTop: 28 },
  list: { gap: 10 },
  emptyToday: { alignItems: 'center', backgroundColor: palette.successSoft, borderRadius: Radius.md, flexDirection: 'row', gap: 10, padding: 16 },
  emptyTodayText: { color: '#168765', fontSize: 14, fontWeight: '700' },
  upcomingCard: { backgroundColor: palette.surface, borderRadius: Radius.md, paddingHorizontal: 14, ...Shadow },
  upcomingRow: { alignItems: 'center', flexDirection: 'row', minHeight: 66 },
  upcomingRowBorder: { borderTopColor: palette.border, borderTopWidth: 1 },
  upcomingIcon: { alignItems: 'center', borderRadius: 10, height: 34, justifyContent: 'center', marginRight: 11, width: 34 },
  upcomingCopy: { flex: 1 },
  upcomingTitle: { color: palette.text, fontSize: 14, fontWeight: '700' },
  upcomingMeta: { color: palette.textSecondary, fontSize: 11, fontWeight: '600', marginTop: 3 },
  noUpcoming: { color: palette.textSecondary, fontSize: 14, paddingVertical: 22, textAlign: 'center' },
  fab: { alignItems: 'center', backgroundColor: palette.primary, borderRadius: 29, bottom: 22, height: 58, justifyContent: 'center', position: 'absolute', right: 20, width: 58, ...Shadow },
  fabPressed: { backgroundColor: palette.primaryPressed, transform: [{ scale: 0.96 }] },
});
