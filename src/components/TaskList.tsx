import React from "react";
import { ClipboardList, Plus, RotateCcw, Sparkles } from "lucide-react";
import { Task } from "../types/task";
import { TaskRow } from "./TaskRow";

interface TaskListProps {
  tasks: Task[];
  totalTaskCount: number;
  hasActiveFilters: boolean;
  onToggleComplete: (id: string) => void;
  onEditTask: (task: Task) => void;
  onRequestDeleteTask: (task: Task) => void;
  onOpenAddModal: () => void;
  onClearFilters: () => void;
  onLoadSampleTasks: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  totalTaskCount,
  hasActiveFilters,
  onToggleComplete,
  onEditTask,
  onRequestDeleteTask,
  onOpenAddModal,
  onClearFilters,
  onLoadSampleTasks,
}) => {
  if (totalTaskCount === 0) {
    return (
      <section
        aria-label="Task list"
        className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <ClipboardList className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-base font-semibold text-slate-900">
          No tasks yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Add your first task to start organizing your day by category, priority, and due date.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
          <button
            type="button"
            onClick={onLoadSampleTasks}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
            <span>Load sample tasks</span>
          </button>
        </div>
      </section>
    );
  }

  if (tasks.length === 0) {
    return (
      <section
        aria-label="Task list"
        className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center"
      >
        <h2 className="font-display text-base font-semibold text-slate-900">
          No matching tasks
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          None of your {totalTaskCount} saved {totalTaskCount === 1 ? "task" : "tasks"} match the
          current search or filter selection.
        </p>
        {hasActiveFilters && (
          <div className="mt-5">
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Task list" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/60 px-4 py-2.5 sm:px-5">
        <span className="text-xs font-medium text-slate-600 tabular-nums">
          Showing {tasks.length} of {totalTaskCount} {totalTaskCount === 1 ? "task" : "tasks"}
        </span>
      </div>
      <ul className="divide-y divide-slate-200">
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEditTask}
            onRequestDelete={onRequestDeleteTask}
          />
        ))}
      </ul>
    </section>
  );
};
