export type TaskCategory = "Personal" | "Study" | "Work";

export type TaskPriority = "Low" | "Medium" | "High";

export type TaskStatusFilter = "all" | "pending" | "completed";

export type TaskSortOption =
  | "default"
  | "dueDateAsc"
  | "dueDateDesc"
  | "priorityDesc"
  | "priorityAsc";

export type SidebarNavView =
  | "all"
  | "today"
  | "pending"
  | "completed"
  | TaskCategory;

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD or empty string
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface TaskFormValues {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
}

export interface TaskSummary {
  total: number;
  completed: number;
  pending: number;
  dueToday: number;
  completionRate: number;
}
