import {
  Task,
  TaskCategory,
  TaskPriority,
  TaskSortOption,
  TaskStatusFilter,
  TaskSummary,
} from "../types/task";

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function createTaskId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Returns local calendar date in YYYY-MM-DD format so "Due Today"
 * reflects the user's actual timezone rather than UTC.
 */
export function getTodayLocalDate(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getOffsetLocalDate(offsetDays: number, referenceDate = new Date()): string {
  const next = new Date(referenceDate);
  next.setDate(next.getDate() + offsetDays);
  return getTodayLocalDate(next);
}

export function formatHeaderDate(referenceDate = new Date()): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(referenceDate);
}

export function isTaskDueToday(task: Task, today = getTodayLocalDate()): boolean {
  return Boolean(task.dueDate) && task.dueDate === today;
}

export function isTaskOverdue(task: Task, today = getTodayLocalDate()): boolean {
  return Boolean(task.dueDate) && !task.completed && task.dueDate < today;
}

export function formatTaskDueDate(dueDate: string, today = getTodayLocalDate()): string {
  if (!dueDate) {
    return "No due date";
  }
  if (dueDate === today) {
    return "Today";
  }
  const tomorrow = getOffsetLocalDate(1);
  if (dueDate === tomorrow) {
    return "Tomorrow";
  }
  const parts = dueDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return dueDate;
  }
  const [year, month, day] = parts;
  const dateObj = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: year !== new Date().getFullYear() ? "numeric" : undefined,
  }).format(dateObj);
}

export function calculateTaskSummary(tasks: Task[], today = getTodayLocalDate()): TaskSummary {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const dueToday = tasks.filter((task) => isTaskDueToday(task, today)).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    pending,
    dueToday,
    completionRate,
  };
}

export interface FilterCriteria {
  searchQuery: string;
  statusFilter: TaskStatusFilter;
  categoryFilter: TaskCategory | "All";
  dueTodayOnly: boolean;
}

export function filterTasks(
  tasks: Task[],
  criteria: FilterCriteria,
  today = getTodayLocalDate()
): Task[] {
  const normalizedQuery = criteria.searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    if (criteria.statusFilter === "pending" && task.completed) {
      return false;
    }
    if (criteria.statusFilter === "completed" && !task.completed) {
      return false;
    }
    if (criteria.categoryFilter !== "All" && task.category !== criteria.categoryFilter) {
      return false;
    }
    if (criteria.dueTodayOnly && !isTaskDueToday(task, today)) {
      return false;
    }
    if (normalizedQuery && !task.title.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    return true;
  });
}

export function sortTasks(tasks: Task[], sortOption: TaskSortOption): Task[] {
  const list = [...tasks];

  switch (sortOption) {
    case "dueDateAsc":
      return list.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
    case "dueDateDesc":
      return list.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return b.dueDate.localeCompare(a.dueDate);
      });
    case "priorityDesc":
      return list.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);
    case "priorityAsc":
      return list.sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]);
    case "default":
    default:
      // Pending tasks first, newest created first within each group
      return list.sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }
}
