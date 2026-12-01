import { createSampleTasks } from "../data/sampleTasks";
import { Task, TaskCategory, TaskPriority } from "../types/task";

const TASKS_STORAGE_KEY = "taskflow_tasks_v1";
const INITIALIZED_STORAGE_KEY = "taskflow_initialized_v1";

const VALID_CATEGORIES: ReadonlySet<TaskCategory> = new Set(["Personal", "Study", "Work"]);
const VALID_PRIORITIES: ReadonlySet<TaskPriority> = new Set(["Low", "Medium", "High"]);

function isValidTask(candidate: unknown): candidate is Task {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const item = candidate as Record<string, unknown>;

  return (
    typeof item.id === "string" &&
    item.id.trim().length > 0 &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    typeof item.description === "string" &&
    VALID_CATEGORIES.has(item.category as TaskCategory) &&
    VALID_PRIORITIES.has(item.priority as TaskPriority) &&
    typeof item.dueDate === "string" &&
    typeof item.completed === "boolean" &&
    typeof item.createdAt === "string" &&
    typeof item.updatedAt === "string"
  );
}

export interface LoadTasksResult {
  tasks: Task[];
  recoveredFromInvalidData: boolean;
}

/**
 * Loads tasks safely from localStorage.
 * Seeds clearly labelled sample tasks only on a fresh first-time visit.
 * Recovers gracefully if stored JSON is malformed or partially invalid.
 */
export function loadTasksFromStorage(): LoadTasksResult {
  try {
    const rawTasks = window.localStorage.getItem(TASKS_STORAGE_KEY);
    const hasInitialized = window.localStorage.getItem(INITIALIZED_STORAGE_KEY) === "true";

    if (rawTasks === null) {
      if (!hasInitialized) {
        const samples = createSampleTasks();
        saveTasksToStorage(samples);
        window.localStorage.setItem(INITIALIZED_STORAGE_KEY, "true");
        return { tasks: samples, recoveredFromInvalidData: false };
      }
      return { tasks: [], recoveredFromInvalidData: false };
    }

    const parsed: unknown = JSON.parse(rawTasks);
    if (!Array.isArray(parsed)) {
      window.localStorage.setItem(INITIALIZED_STORAGE_KEY, "true");
      return { tasks: [], recoveredFromInvalidData: true };
    }

    const validTasks = parsed.filter(isValidTask);
    const recoveredFromInvalidData = validTasks.length !== parsed.length;

    if (recoveredFromInvalidData) {
      saveTasksToStorage(validTasks);
    }
    window.localStorage.setItem(INITIALIZED_STORAGE_KEY, "true");

    return { tasks: validTasks, recoveredFromInvalidData };
  } catch {
    try {
      window.localStorage.setItem(INITIALIZED_STORAGE_KEY, "true");
    } catch {
      // Ignore storage quota/availability errors
    }
    return { tasks: [], recoveredFromInvalidData: true };
  }
}

export function saveTasksToStorage(tasks: Task[]): boolean {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    window.localStorage.setItem(INITIALIZED_STORAGE_KEY, "true");
    return true;
  } catch {
    return false;
  }
}
