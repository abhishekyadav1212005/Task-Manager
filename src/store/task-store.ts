import { addDays, format, subDays } from 'date-fns';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { categoryColors } from '@/constants/colors';
import { deleteTaskFromDb, loadTasksFromDb, upsertTaskInDb } from '@/store/task-db';
import type { Category, Task, TaskDraft } from '@/types/task';

const USER_NAME_STORAGE_KEY = 'taskflow_user_name';
const DEFAULT_USER_NAME = 'Alex';

async function loadStoredUserName(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' ? window.localStorage.getItem(USER_NAME_STORAGE_KEY) : null;
    }
    return await SecureStore.getItemAsync(USER_NAME_STORAGE_KEY);
  } catch {
    return null;
  }
}

async function persistUserName(name: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(USER_NAME_STORAGE_KEY, name);
      }
      return;
    }
    await SecureStore.setItemAsync(USER_NAME_STORAGE_KEY, name);
  } catch {
    // Ignore persistence failures so in-memory updates still work.
  }
}

export const defaultCategories: Category[] = [
  { id: 'personal', name: 'Personal', color: categoryColors.personal, icon: 'person-outline' },
  { id: 'work', name: 'Work', color: categoryColors.work, icon: 'briefcase-outline' },
  { id: 'study', name: 'Study', color: categoryColors.study, icon: 'book-outline' },
  { id: 'shopping', name: 'Shopping', color: categoryColors.shopping, icon: 'cart-outline' },
  { id: 'health', name: 'Health', color: categoryColors.health, icon: 'heart-outline' },
  { id: 'other', name: 'Other', color: categoryColors.other, icon: 'apps-outline' },
];

const toDateKey = (date: Date) => format(date, 'yyyy-MM-dd');
const now = new Date();

const initialTasks: Task[] = [
  {
    id: 'seed-design-review',
    userId: null,
    title: 'Review mobile design handoff',
    description: 'Check the final interaction notes before the afternoon review.',
    categoryId: 'work',
    priority: 'high',
    status: 'in_progress',
    createdAt: subDays(now, 2).toISOString(),
    updatedAt: now.toISOString(),
    dueDate: toDateKey(now),
    dueTime: '10:30',
    reminderAt: null,
    completedAt: null,
    tags: ['Design'],
    syncState: 'local',
  },
  {
    id: 'seed-run',
    userId: null,
    title: 'Evening run',
    description: 'Thirty minutes at an easy pace.',
    categoryId: 'health',
    priority: 'medium',
    status: 'pending',
    createdAt: subDays(now, 1).toISOString(),
    updatedAt: now.toISOString(),
    dueDate: toDateKey(now),
    dueTime: '18:00',
    reminderAt: null,
    completedAt: null,
    tags: ['Wellbeing'],
    syncState: 'local',
  },
  {
    id: 'seed-brief',
    userId: null,
    title: 'Outline project brief',
    description: 'Capture goals, scope, and success measures for the new project.',
    categoryId: 'study',
    priority: 'medium',
    status: 'completed',
    createdAt: subDays(now, 3).toISOString(),
    updatedAt: now.toISOString(),
    dueDate: toDateKey(now),
    dueTime: '09:00',
    reminderAt: null,
    completedAt: now.toISOString(),
    tags: [],
    syncState: 'local',
  },
  {
    id: 'seed-groceries',
    userId: null,
    title: 'Pick up groceries',
    description: 'Fruit, coffee, oats, and ingredients for dinner.',
    categoryId: 'shopping',
    priority: 'low',
    status: 'pending',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    dueDate: toDateKey(addDays(now, 1)),
    dueTime: '17:30',
    reminderAt: null,
    completedAt: null,
    tags: [],
    syncState: 'local',
  },
  {
    id: 'seed-budget',
    userId: null,
    title: 'Plan the monthly budget',
    description: 'Review recurring subscriptions and allocate savings.',
    categoryId: 'personal',
    priority: 'urgent',
    status: 'pending',
    createdAt: subDays(now, 4).toISOString(),
    updatedAt: now.toISOString(),
    dueDate: toDateKey(subDays(now, 1)),
    dueTime: null,
    reminderAt: null,
    completedAt: null,
    tags: ['Finance'],
    syncState: 'local',
  },
];

const makeId = () => `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

interface TaskState {
  tasks: Task[];
  categories: Category[];
  userName: string;
  setUserName: (name: string) => void;
  hydrateUserName: () => Promise<void>;
  hydrateTasks: () => Promise<void>;
  addTask: (draft: TaskDraft) => Task;
  updateTask: (id: string, changes: Partial<TaskDraft>) => void;
  toggleTaskCompletion: (id: string) => void;
  deleteTask: (id: string) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: initialTasks,
  categories: defaultCategories,
  userName: DEFAULT_USER_NAME,
  setUserName: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set({ userName: trimmed });
    void persistUserName(trimmed);
  },
  hydrateUserName: async () => {
    const stored = await loadStoredUserName();
    if (stored?.trim()) {
      set({ userName: stored.trim() });
    }
  },
  hydrateTasks: async () => {
    try {
      const tasks = await loadTasksFromDb(initialTasks);
      set({ tasks });
    } catch {
      // Keep initialTasks in memory if database load fails.
    }
  },
  addTask: (draft) => {
    const timestamp = new Date().toISOString();
    const task: Task = {
      id: makeId(),
      userId: null,
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      status: 'pending',
      createdAt: timestamp,
      updatedAt: timestamp,
      reminderAt: null,
      completedAt: null,
      syncState: 'local',
    };
    const nextTasks = [task, ...get().tasks];
    set({ tasks: nextTasks });
    void upsertTaskInDb(task, nextTasks).catch(() => {});
    return task;
  },
  updateTask: (id, changes) => {
    let updatedTask: Task | undefined;
    const nextTasks = get().tasks.map((task) => {
      if (task.id !== id) return task;
      updatedTask = { ...task, ...changes, updatedAt: new Date().toISOString(), syncState: 'local' };
      return updatedTask;
    });
    set({ tasks: nextTasks });
    if (updatedTask) {
      void upsertTaskInDb(updatedTask, nextTasks).catch(() => {});
    }
  },
  toggleTaskCompletion: (id) => {
    let updatedTask: Task | undefined;
    const nextTasks = get().tasks.map((task) => {
      if (task.id !== id) return task;
      const isComplete = task.status === 'completed';
      updatedTask = {
        ...task,
        status: isComplete ? 'pending' : 'completed',
        completedAt: isComplete ? null : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        syncState: 'local',
      };
      return updatedTask;
    });
    set({ tasks: nextTasks });
    if (updatedTask) {
      void upsertTaskInDb(updatedTask, nextTasks).catch(() => {});
    }
  },
  deleteTask: (id) => {
    const nextTasks = get().tasks.filter((task) => task.id !== id);
    set({ tasks: nextTasks });
    void deleteTaskFromDb(id, nextTasks).catch(() => {});
  },
}));
