import React from "react";
import { Calendar, Check, Pencil, Trash2 } from "lucide-react";
import { Task, TaskPriority } from "../types/task";
import { formatTaskDueDate, getTodayLocalDate, isTaskDueToday, isTaskOverdue } from "../utils/taskLogic";

interface TaskRowProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  High: "text-red-700 font-medium",
  Medium: "text-amber-700 font-medium",
  Low: "text-slate-600",
};

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onRequestDelete,
}) => {
  const today = getTodayLocalDate();
  const overdue = isTaskOverdue(task, today);
  const dueToday = isTaskDueToday(task, today);
  const formattedDueDate = formatTaskDueDate(task.dueDate, today);

  return (
    <li className="group flex items-start justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-slate-50/70 sm:px-5 sm:py-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={`Mark "${task.title}" as ${task.completed ? "pending" : "completed"}`}
          onClick={() => onToggleComplete(task.id)}
          className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
              task.completed
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-300 bg-white text-transparent group-hover:border-slate-400"
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          </span>
        </button>

        <div className="min-w-0 flex-1 pt-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3
              className={`text-sm font-medium leading-snug sm:text-[15px] ${
                task.completed ? "text-slate-400 line-through" : "text-slate-900"
              }`}
            >
              {task.title}
            </h3>
            {task.isSample && (
              <span className="text-xs font-medium text-blue-600">Sample</span>
            )}
          </div>

          {task.description && (
            <p
              className={`mt-1 whitespace-pre-line text-xs leading-relaxed sm:text-sm ${
                task.completed ? "text-slate-400" : "text-slate-600"
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Unboxed metadata row with typographic separators */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{task.category}</span>
            <span aria-hidden="true">·</span>
            <span className={PRIORITY_TEXT_CLASS[task.priority]}>{task.priority} priority</span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                overdue
                  ? "font-medium text-red-700"
                  : dueToday && !task.completed
                    ? "font-medium text-amber-700"
                    : "text-slate-500"
              }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {formattedDueDate}
                {overdue ? " (Overdue)" : ""}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className={task.completed ? "text-emerald-700" : "text-slate-500"}>
              {task.completed ? "Completed" : "Pending"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 pt-0.5">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onRequestDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
};
