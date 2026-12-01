import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

import type { Task } from '@/types/task';

const DB_NAME = 'taskflow.db';
const WEB_TASKS_KEY = 'taskflow_tasks';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY NOT NULL,
          data TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS meta (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function loadTasksFromDb(seedTasks: Task[]): Promise<Task[]> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return seedTasks;
    const raw = window.localStorage.getItem(WEB_TASKS_KEY);
    if (!raw) {
      window.localStorage.setItem(WEB_TASKS_KEY, JSON.stringify(seedTasks));
      return seedTasks;
    }
    return JSON.parse(raw) as Task[];
  }

  const db = await getDb();
  const seeded = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    ['tasks_seeded'],
  );

  if (!seeded) {
    await db.withTransactionAsync(async () => {
      for (const task of seedTasks) {
        await db.runAsync(
          'INSERT OR IGNORE INTO tasks (id, data, created_at) VALUES (?, ?, ?)',
          [task.id, JSON.stringify(task), task.createdAt],
        );
      }
      await db.runAsync(
        'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
        ['tasks_seeded', '1'],
      );
    });
    return seedTasks;
  }

  const rows = await db.getAllAsync<{ data: string }>(
    'SELECT data FROM tasks ORDER BY created_at DESC',
  );
  return rows.map((row) => JSON.parse(row.data) as Task);
}

export async function upsertTaskInDb(task: Task, allTasks?: Task[]): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && allTasks) {
      window.localStorage.setItem(WEB_TASKS_KEY, JSON.stringify(allTasks));
    }
    return;
  }

  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO tasks (id, data, created_at) VALUES (?, ?, ?)',
    [task.id, JSON.stringify(task), task.createdAt],
  );
}

export async function deleteTaskFromDb(id: string, allTasks?: Task[]): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && allTasks) {
      window.localStorage.setItem(WEB_TASKS_KEY, JSON.stringify(allTasks));
    }
    return;
  }

  const db = await getDb();
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}
