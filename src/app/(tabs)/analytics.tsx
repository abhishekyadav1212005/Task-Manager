import { Ionicons } from '@expo/vector-icons';
import { format, subDays } from 'date-fns';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { SectionHeading } from '@/components/common/section-heading';
import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import { isTaskOverdue } from '@/utils/task-utils';

export default function AnalyticsScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const categories = useTaskStore((state) => state.categories);

  const analytics = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const overdue = tasks.filter((task) => isTaskOverdue(task)).length;
    const completion = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    const categoryData = categories
      .map((category) => ({ ...category, count: tasks.filter((task) => task.categoryId === category.id).length }))
      .filter((category) => category.count > 0);
    const maxCategoryCount = Math.max(...categoryData.map((category) => category.count), 1);
    const week = Array.from({ length: 7 }, (_, index) => subDays(new Date(), 6 - index)).map((date) => {
      const dateKey = format(date, 'yyyy-MM-dd');
      return {
        label: format(date, 'EEEEE'),
        count: tasks.filter((task) => task.completedAt?.startsWith(dateKey)).length,
      };
    });
    const maxDaily = Math.max(...week.map((day) => day.count), 1);
    return { categoryData, completed, completion, maxCategoryCount, maxDaily, overdue, week };
  }, [categories, tasks]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Your momentum, calculated from your tasks.</Text>

        <View style={styles.hero}>
          <View style={styles.heroRing}>
            <Text style={styles.heroNumber}>{analytics.completion}%</Text>
            <Text style={styles.heroRingLabel}>COMPLETE</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Completion rate</Text>
            <Text style={styles.heroText}>{analytics.completed} of {tasks.length} tasks have crossed the finish line.</Text>
          </View>
        </View>

        <View style={styles.metricRow}>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: palette.successSoft }]}><Ionicons color={palette.success} name="checkmark-done-outline" size={18} /></View>
            <Text style={styles.metricValue}>{analytics.completed}</Text>
            <Text style={styles.metricLabel}>Completed</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: palette.dangerSoft }]}><Ionicons color={palette.danger} name="alert-circle-outline" size={18} /></View>
            <Text style={styles.metricValue}>{analytics.overdue}</Text>
            <Text style={styles.metricLabel}>Overdue</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: palette.lavender }]}><Ionicons color={palette.primary} name="layers-outline" size={18} /></View>
            <Text style={styles.metricValue}>{tasks.length - analytics.completed}</Text>
            <Text style={styles.metricLabel}>Open</Text>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading title="Weekly productivity" />
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}><Text style={styles.chartTitle}>Tasks completed</Text><Text style={styles.chartCaption}>Last 7 days</Text></View>
            <View style={styles.bars}>
              {analytics.week.map((day, index) => (
                <View key={`${day.label}-${index}`} style={styles.barColumn}>
                  <View style={styles.barTrack}>
                    <View style={[styles.bar, { height: `${Math.max((day.count / analytics.maxDaily) * 100, day.count ? 12 : 0)}%` }]} />
                  </View>
                  <Text style={styles.barLabel}>{day.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading title="Tasks by category" />
          <View style={styles.breakdownCard}>
            {analytics.categoryData.map((category, index) => (
              <View key={category.id} style={[styles.breakdownRow, index > 0 && styles.breakdownBorder]}>
                <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
                <Text style={styles.categoryName}>{category.name}</Text>
                <View style={styles.categoryTrack}><View style={[styles.categoryFill, { backgroundColor: category.color, width: `${(category.count / analytics.maxCategoryCount) * 100}%` }]} /></View>
                <Text style={styles.categoryCount}>{category.count}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 95, paddingHorizontal: 20, paddingTop: 10 },
  title: { color: palette.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { color: palette.textSecondary, fontSize: 13, fontWeight: '600', marginTop: 4 },
  hero: { alignItems: 'center', backgroundColor: palette.primary, borderRadius: Radius.xl, flexDirection: 'row', marginTop: 22, overflow: 'hidden', padding: 19, ...Shadow },
  heroRing: { alignItems: 'center', backgroundColor: '#8B84FF', borderColor: '#C3BFFF', borderRadius: 43, borderWidth: 4, height: 86, justifyContent: 'center', width: 86 },
  heroNumber: { color: palette.surface, fontSize: 22, fontWeight: '800' },
  heroRingLabel: { color: '#E6E4FF', fontSize: 7, fontWeight: '800', letterSpacing: 0.7, marginTop: 2 },
  heroCopy: { flex: 1, marginLeft: 18 },
  heroTitle: { color: palette.surface, fontSize: 17, fontWeight: '800' },
  heroText: { color: '#E7E5FF', fontSize: 12, lineHeight: 17, marginTop: 5 },
  metricRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  metricCard: { backgroundColor: palette.surface, borderRadius: Radius.md, flex: 1, padding: 12, ...Shadow },
  metricIcon: { alignItems: 'center', borderRadius: 9, height: 32, justifyContent: 'center', width: 32 },
  metricValue: { color: palette.text, fontSize: 21, fontWeight: '800', marginTop: 10 },
  metricLabel: { color: palette.textSecondary, fontSize: 10, fontWeight: '700', marginTop: 2 },
  section: { marginTop: 28 },
  chartCard: { backgroundColor: palette.surface, borderRadius: Radius.lg, padding: 16, ...Shadow },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  chartTitle: { color: palette.text, fontSize: 13, fontWeight: '800' },
  chartCaption: { color: palette.textSecondary, fontSize: 11, fontWeight: '600' },
  bars: { alignItems: 'flex-end', flexDirection: 'row', height: 142, justifyContent: 'space-between', marginTop: 15 },
  barColumn: { alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' },
  barTrack: { backgroundColor: '#F0EFF5', borderRadius: 99, height: 108, justifyContent: 'flex-end', overflow: 'hidden', width: 12 },
  bar: { backgroundColor: palette.primary, borderRadius: 99, width: '100%' },
  barLabel: { color: palette.textSecondary, fontSize: 10, fontWeight: '700', marginTop: 7 },
  breakdownCard: { backgroundColor: palette.surface, borderRadius: Radius.lg, paddingHorizontal: 15, ...Shadow },
  breakdownRow: { alignItems: 'center', flexDirection: 'row', minHeight: 57 },
  breakdownBorder: { borderTopColor: palette.border, borderTopWidth: 1 },
  categoryDot: { borderRadius: 5, height: 10, marginRight: 9, width: 10 },
  categoryName: { color: palette.text, fontSize: 13, fontWeight: '700', width: 70 },
  categoryTrack: { backgroundColor: '#F0EFF5', borderRadius: 99, flex: 1, height: 7, overflow: 'hidden' },
  categoryFill: { borderRadius: 99, height: '100%' },
  categoryCount: { color: palette.textSecondary, fontSize: 13, fontWeight: '800', marginLeft: 10, textAlign: 'right', width: 15 },
});
