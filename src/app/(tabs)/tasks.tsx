import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { TaskCard } from '@/components/tasks/task-card';
import { palette } from '@/constants/colors';
import { Radius } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import { findCategory } from '@/utils/task-utils';

type Filter = 'all' | 'open' | 'completed';

const filters: { label: string; value: Filter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'Completed', value: 'completed' },
];

export default function TasksScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const categories = useTaskStore((state) => state.categories);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const filteredTasks = useMemo(() => {
    const cleanQuery = query.trim().toLocaleLowerCase();
    return tasks
      .filter((task) => filter === 'all' || (filter === 'completed' ? task.status === 'completed' : task.status !== 'completed'))
      .filter((task) => !cleanQuery || `${task.title} ${task.description}`.toLocaleLowerCase().includes(cleanQuery))
      .sort((left, right) => (left.dueDate ?? '9999').localeCompare(right.dueDate ?? '9999'));
  }, [filter, query, tasks]);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My tasks</Text>
          <Text style={styles.subtitle}>{tasks.filter((task) => task.status !== 'completed').length} tasks to keep moving</Text>
        </View>
        <Pressable accessibilityLabel="Add task" onPress={() => router.push('/task/new')} style={styles.addButton}>
          <Ionicons color={palette.surface} name="add" size={23} />
        </Pressable>
      </View>
      <View style={styles.searchBox}>
        <Ionicons color={palette.textSecondary} name="search-outline" size={19} />
        <TextInput
          accessibilityLabel="Search tasks"
          clearButtonMode="while-editing"
          onChangeText={setQuery}
          placeholder="Search title or description"
          placeholderTextColor="#AAA8B6"
          style={styles.searchInput}
          value={query}
        />
      </View>
      <View style={styles.filterRow}>
        {filters.map((option) => {
          const active = option.value === filter;
          return (
            <Pressable key={option.value} onPress={() => setFilter(option.value)} style={[styles.filter, active && styles.filterActive]}>
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filteredTasks.length ? filteredTasks.map((task) => (
          <TaskCard
            category={findCategory(categories, task.categoryId)}
            key={task.id}
            onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
            onToggle={() => toggleTaskCompletion(task.id)}
            task={task}
          />
        )) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}><Ionicons color={palette.primary} name="search-outline" size={24} /></View>
            <Text style={styles.emptyTitle}>No matching tasks</Text>
            <Text style={styles.emptyCopy}>Try a different search or create a fresh task.</Text>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
  title: { color: palette.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { color: palette.textSecondary, fontSize: 13, fontWeight: '600', marginTop: 4 },
  addButton: { alignItems: 'center', backgroundColor: palette.primary, borderRadius: 17, height: 40, justifyContent: 'center', width: 40 },
  searchBox: { alignItems: 'center', backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.md, borderWidth: 1, flexDirection: 'row', marginHorizontal: 20, marginTop: 22, paddingHorizontal: 13 },
  searchInput: { color: palette.text, flex: 1, fontSize: 14, fontWeight: '500', height: 48, marginLeft: 9 },
  filterRow: { flexDirection: 'row', gap: 8, marginHorizontal: 20, marginTop: 14 },
  filter: { backgroundColor: palette.surface, borderColor: palette.border, borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  filterActive: { backgroundColor: palette.lavender, borderColor: palette.primary },
  filterText: { color: palette.textSecondary, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: palette.primary },
  list: { gap: 10, padding: 20, paddingBottom: 92 },
  emptyState: { alignItems: 'center', paddingHorizontal: 35, paddingTop: 70 },
  emptyIcon: { alignItems: 'center', backgroundColor: palette.lavender, borderRadius: 24, height: 48, justifyContent: 'center', width: 48 },
  emptyTitle: { color: palette.text, fontSize: 17, fontWeight: '800', marginTop: 14 },
  emptyCopy: { color: palette.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6, textAlign: 'center' },
});
