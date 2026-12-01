import { Ionicons } from '@expo/vector-icons';
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from 'date-fns';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { TaskCard } from '@/components/tasks/task-card';
import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import type { Task } from '@/types/task';
import { findCategory } from '@/utils/task-utils';

type CalendarMode = 'week' | 'month';

const weekdayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function CalendarScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const categories = useTaskStore((state) => state.categories);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);

  const today = useMemo(() => new Date(), []);
  const [mode, setMode] = useState<CalendarMode>('month');
  const [cursorDate, setCursorDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);

  const selectedKey = format(selectedDate, 'yyyy-MM-dd');

  const tasksByDate = useMemo(() => {
    const grouped = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const existing = grouped.get(task.dueDate);
      if (existing) {
        existing.push(task);
      } else {
        grouped.set(task.dueDate, [task]);
      }
    }
    return grouped;
  }, [tasks]);

  const calendarDays = useMemo(() => {
    if (mode === 'week') {
      const start = startOfWeek(cursorDate, { weekStartsOn: 1 });
      return Array.from({ length: 7 }, (_, index) => addDays(start, index));
    }
    const monthStart = startOfMonth(cursorDate);
    const monthEnd = endOfMonth(cursorDate);
    return eachDayOfInterval({
      start: startOfWeek(monthStart, { weekStartsOn: 1 }),
      end: endOfWeek(monthEnd, { weekStartsOn: 1 }),
    });
  }, [cursorDate, mode]);

  const selectedTasks = useMemo(() => {
    const list = tasksByDate.get(selectedKey) ?? [];
    return [...list].sort((left, right) => {
      if (left.status !== right.status) {
        return left.status === 'completed' ? 1 : -1;
      }
      return (left.dueTime ?? '99:99').localeCompare(right.dueTime ?? '99:99');
    });
  }, [selectedKey, tasksByDate]);

  const completedCount = selectedTasks.filter((task) => task.status === 'completed').length;

  const rangeLabel = useMemo(() => {
    if (mode === 'month') {
      return format(cursorDate, 'MMMM yyyy');
    }
    const weekStart = startOfWeek(cursorDate, { weekStartsOn: 1 });
    const weekEnd = addDays(weekStart, 6);
    if (isSameMonth(weekStart, weekEnd)) {
      return `${format(weekStart, 'd')} – ${format(weekEnd, 'd MMM yyyy')}`;
    }
    return `${format(weekStart, 'd MMM')} – ${format(weekEnd, 'd MMM')}`;
  }, [cursorDate, mode]);

  const shiftPeriod = (direction: -1 | 1) => {
    setCursorDate((current) => {
      if (mode === 'month') {
        return direction === 1 ? addMonths(current, 1) : subMonths(current, 1);
      }
      return direction === 1 ? addWeeks(current, 1) : subWeeks(current, 1);
    });
  };

  const jumpToToday = () => {
    setCursorDate(today);
    setSelectedDate(today);
  };

  const openNewTaskForSelectedDate = () => {
    router.push({ pathname: '/task/new', params: { date: selectedKey } });
  };

  const showTodayButton = !isSameDay(selectedDate, today) || !isSameMonth(cursorDate, today);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Calendar</Text>
            <Text style={styles.subtitle}>{format(selectedDate, 'EEEE, d MMMM')}</Text>
          </View>
          <View style={styles.modeSwitch}>
            {(['week', 'month'] as const).map((option) => {
              const active = mode === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setMode(option)}
                  style={[styles.modePill, active && styles.modePillActive]}>
                  <Text style={[styles.modePillText, active && styles.modePillTextActive]}>
                    {option === 'week' ? 'Week' : 'Month'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.calendarCard}>
          <View style={styles.cardToolbar}>
            <Text style={styles.rangeLabel}>{rangeLabel}</Text>
            <View style={styles.toolbarActions}>
              {showTodayButton ? (
                <Pressable onPress={jumpToToday} style={styles.todayChip}>
                  <Text style={styles.todayChipText}>Today</Text>
                </Pressable>
              ) : null}
              <Pressable accessibilityLabel="Previous period" hitSlop={6} onPress={() => shiftPeriod(-1)} style={styles.navButton}>
                <Ionicons color={palette.text} name="chevron-back" size={16} />
              </Pressable>
              <Pressable accessibilityLabel="Next period" hitSlop={6} onPress={() => shiftPeriod(1)} style={styles.navButton}>
                <Ionicons color={palette.text} name="chevron-forward" size={16} />
              </Pressable>
            </View>
          </View>

          <View style={styles.weekdayRow}>
            {weekdayLabels.map((label, index) => (
              <Text key={`${label}-${index}`} style={styles.weekdayLabel}>
                {label}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {calendarDays.map((date) => {
              const dateKey = format(date, 'yyyy-MM-dd');
              const dayTasks = tasksByDate.get(dateKey) ?? [];
              const selected = isSameDay(date, selectedDate);
              const isToday = isSameDay(date, today);
              const inCurrentMonth = mode === 'week' || isSameMonth(date, cursorDate);

              const dotColors = Array.from(
                new Set(dayTasks.map((task) => findCategory(categories, task.categoryId).color)),
              ).slice(0, 3);

              return (
                <Pressable
                  key={dateKey}
                  onPress={() => {
                    setSelectedDate(date);
                    if (!isSameMonth(date, cursorDate)) {
                      setCursorDate(date);
                    }
                  }}
                  style={styles.dayCell}>
                  <View
                    style={[
                      styles.dayCircle,
                      isToday && !selected && styles.dayCircleToday,
                      selected && styles.dayCircleSelected,
                    ]}>
                    <Text
                      style={[
                        styles.dayNumberText,
                        !inCurrentMonth && styles.dayNumberMuted,
                        isToday && !selected && styles.dayNumberToday,
                        selected && styles.dayNumberSelected,
                      ]}>
                      {format(date, 'd')}
                    </Text>
                  </View>
                  <View style={styles.dotsRow}>
                    {dotColors.map((color) => (
                      <View
                        key={color}
                        style={[
                          styles.dot,
                          { backgroundColor: selected ? palette.primary : color },
                        ]}
                      />
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.agendaHeader}>
          <View style={styles.agendaCopy}>
            <Text style={styles.agendaTitle}>
              {isSameDay(selectedDate, today) ? 'Today’s agenda' : format(selectedDate, 'd MMMM')}
            </Text>
            <Text style={styles.agendaMeta}>
              {selectedTasks.length
                ? `${completedCount} of ${selectedTasks.length} completed`
                : 'No tasks due on this date'}
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Add task for selected date"
            onPress={openNewTaskForSelectedDate}
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}>
            <Ionicons color={palette.surface} name="add" size={16} />
            <Text style={styles.addButtonText}>Add task</Text>
          </Pressable>
        </View>

        {selectedTasks.length ? (
          <View style={styles.list}>
            {selectedTasks.map((task) => (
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
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>
              <Ionicons color={palette.primary} name="calendar-clear-outline" size={24} />
            </View>
            <Text style={styles.emptyTitle}>Your schedule is open</Text>
            <Text style={styles.emptyText}>Plan ahead by adding a task for {format(selectedDate, 'd MMM')}.</Text>
            <Pressable
              onPress={openNewTaskForSelectedDate}
              style={({ pressed }) => [styles.emptyCta, pressed && styles.emptyCtaPressed]}>
              <Ionicons color={palette.primary} name="add-circle-outline" size={17} />
              <Text style={styles.emptyCtaText}>Schedule a task</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 100, paddingHorizontal: 20, paddingTop: 10 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  title: { color: palette.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { color: palette.textSecondary, fontSize: 13, fontWeight: '600', marginTop: 4 },
  modeSwitch: { backgroundColor: palette.lavender, borderRadius: Radius.pill, flexDirection: 'row', padding: 3 },
  modePill: { borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  modePillActive: { backgroundColor: palette.surface, ...Shadow },
  modePillText: { color: palette.textSecondary, fontSize: 12, fontWeight: '700' },
  modePillTextActive: { color: palette.primary, fontWeight: '800' },
  calendarCard: { backgroundColor: palette.surface, borderRadius: Radius.lg, marginTop: 20, padding: 14, ...Shadow },
  cardToolbar: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14, paddingHorizontal: 4 },
  rangeLabel: { color: palette.text, fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  toolbarActions: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  todayChip: { backgroundColor: palette.lavender, borderRadius: Radius.pill, marginRight: 2, paddingHorizontal: 10, paddingVertical: 5 },
  todayChipText: { color: palette.primary, fontSize: 11, fontWeight: '800' },
  navButton: { alignItems: 'center', backgroundColor: palette.background, borderColor: palette.border, borderRadius: 14, borderWidth: 1, height: 28, justifyContent: 'center', width: 28 },
  weekdayRow: { flexDirection: 'row', marginBottom: 6 },
  weekdayLabel: { color: palette.textSecondary, flex: 1, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { alignItems: 'center', paddingVertical: 4, width: '14.2857%' },
  dayCircle: { alignItems: 'center', borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
  dayCircleToday: { backgroundColor: palette.lavender, borderColor: palette.primary, borderWidth: 1.5 },
  dayCircleSelected: { backgroundColor: palette.primary },
  dayNumberText: { color: palette.text, fontSize: 14, fontWeight: '700' },
  dayNumberMuted: { color: '#C5C3D3', fontWeight: '600' },
  dayNumberToday: { color: palette.primary, fontWeight: '800' },
  dayNumberSelected: { color: palette.surface, fontWeight: '800' },
  dotsRow: { flexDirection: 'row', gap: 3, height: 6, marginTop: 3 },
  dot: { borderRadius: 2.5, height: 5, width: 5 },
  agendaHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14, marginTop: 26 },
  agendaCopy: { flex: 1, marginRight: 12 },
  agendaTitle: { color: palette.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  agendaMeta: { color: palette.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 3 },
  addButton: { alignItems: 'center', backgroundColor: palette.primary, borderRadius: Radius.pill, flexDirection: 'row', gap: 4, paddingHorizontal: 13, paddingVertical: 8 },
  addButtonPressed: { backgroundColor: palette.primaryPressed },
  addButtonText: { color: palette.surface, fontSize: 12, fontWeight: '800' },
  list: { gap: 10 },
  emptyCard: { alignItems: 'center', backgroundColor: palette.surface, borderRadius: Radius.lg, paddingHorizontal: 22, paddingVertical: 28, ...Shadow },
  emptyIconWrap: { alignItems: 'center', backgroundColor: palette.lavender, borderRadius: 24, height: 48, justifyContent: 'center', width: 48 },
  emptyTitle: { color: palette.text, fontSize: 15, fontWeight: '800', marginTop: 14 },
  emptyText: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 5, textAlign: 'center' },
  emptyCta: { alignItems: 'center', backgroundColor: palette.lavender, borderRadius: Radius.pill, flexDirection: 'row', gap: 6, marginTop: 16, paddingHorizontal: 14, paddingVertical: 9 },
  emptyCtaPressed: { backgroundColor: palette.lavenderStrong },
  emptyCtaText: { color: palette.primary, fontSize: 13, fontWeight: '800' },
});
