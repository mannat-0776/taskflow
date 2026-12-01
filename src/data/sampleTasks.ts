import { Task } from "../types/task";
import { getOffsetLocalDate, getTodayLocalDate } from "../utils/taskLogic";

export function createSampleTasks(): Task[] {
  const today = getTodayLocalDate();
  const tomorrow = getOffsetLocalDate(1);
  const inTwoDays = getOffsetLocalDate(2);
  const nowIso = new Date().toISOString();

  return [
    {
      id: "sample-task-1",
      title: "Review Q4 project roadmap and milestones",
      description: "Confirm timeline updates with engineering and update release checklist.",
      category: "Work",
      priority: "High",
      dueDate: today,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      isSample: true,
    },
    {
      id: "sample-task-2",
      title: "Complete TypeScript generics practice module",
      description: "Work through Chapters 4 and 5 exercises and summarize key utility types.",
      category: "Study",
      priority: "Medium",
      dueDate: tomorrow,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      isSample: true,
    },
    {
      id: "sample-task-3",
      title: "Grocery run and weekly meal prep",
      description: "Pick up fresh vegetables, oats, coffee beans, and olive oil.",
      category: "Personal",
      priority: "Low",
      dueDate: inTwoDays,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      isSample: true,
    },
    {
      id: "sample-task-4",
      title: "Send weekly progress summary email",
      description: "Share completed deliverables and blockers for Monday standup.",
      category: "Work",
      priority: "Medium",
      dueDate: today,
      completed: true,
      createdAt: nowIso,
      updatedAt: nowIso,
      isSample: true,
    },
  ];
}
