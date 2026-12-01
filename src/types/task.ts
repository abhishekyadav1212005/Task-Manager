export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export type SyncState = 'local' | 'synced' | 'pending';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Task {
  id: string;
  userId: string | null;
  title: string;
  description: string;
  categoryId: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  dueTime: string | null;
  reminderAt: string | null;
  completedAt: string | null;
  tags: string[];
  syncState: SyncState;
}

export type TaskDraft = Pick<
  Task,
  'title' | 'description' | 'categoryId' | 'priority' | 'dueDate' | 'dueTime' | 'tags'
>;
