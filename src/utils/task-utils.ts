import { format, isBefore, isToday, parseISO, startOfDay } from 'date-fns';

import { palette } from '@/constants/colors';
import type { Category, Task, TaskPriority } from '@/types/task';

export const priorityMeta: Record<TaskPriority, { label: string; color: string; background: string }> = {
  low: { label: 'Low', color: palette.success, background: palette.successSoft },
  medium: { label: 'Medium', color: palette.warning, background: palette.warningSoft },
  high: { label: 'High', color: '#E17B3A', background: '#FFF0E7' },
  urgent: { label: 'Urgent', color: palette.danger, background: palette.dangerSoft },
};

export function getTaskDate(task: Task): Date | null {
  if (!task.dueDate) return null;
  return parseISO(`${task.dueDate}T${task.dueTime ?? '23:59'}:00`);
}

export function isTaskOverdue(task: Task, now = new Date()): boolean {
  const taskDate = getTaskDate(task);
  return task.status !== 'completed' && Boolean(taskDate && isBefore(taskDate, startOfDay(now)));
}

export function isTaskDueToday(task: Task, now = new Date()): boolean {
  const taskDate = getTaskDate(task);
  return Boolean(taskDate && isToday(taskDate));
}

export function taskDueLabel(task: Task): string {
  const taskDate = getTaskDate(task);
  if (!taskDate) return 'No deadline';
  if (isToday(taskDate)) return task.dueTime ? `Today, ${task.dueTime}` : 'Today';
  return format(taskDate, task.dueTime ? "EEE, d MMM · HH:mm" : 'EEE, d MMM');
}

export function findCategory(categories: Category[], categoryId: string): Category {
  return categories.find((category) => category.id === categoryId) ?? categories[categories.length - 1];
}

export function getUserInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || 'A';
}
