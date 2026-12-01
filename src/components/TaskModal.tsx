import React, { useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";
import { Task, TaskCategory, TaskFormValues, TaskPriority } from "../types/task";

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultCategory: TaskCategory;
  onClose: () => void;
  onSave: (values: TaskFormValues) => void;
}

const CATEGORIES: TaskCategory[] = ["Personal", "Study", "Work"];
const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High"];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultCategory,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>(defaultCategory);
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [titleError, setTitleError] = useState<string | null>(null);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [isSuggestingNotes, setIsSuggestingNotes] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
    } else {
      setTitle("");
      setDescription("");
      setCategory(defaultCategory);
      setPriority("Medium");
      setDueDate("");
    }
    setTitleError(null);
    setNotesError(null);

    const frame = requestAnimationFrame(() => {
      titleInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, editingTask, defaultCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Task title is required and cannot be blank.");
      titleInputRef.current?.focus();
      return;
    }

    onSave({
      title: trimmedTitle,
      description: description.trim(),
      category,
      priority,
      dueDate,
    });
  };

  const handleSuggestNotes = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Enter a task title first before generating steps.");
      titleInputRef.current?.focus();
      return;
    }

    setIsSuggestingNotes(true);
    setNotesError(null);

    try {
      const response = await fetch("/api/tasks/suggest-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmedTitle, category }),
      });
      const data = (await response.json()) as { notes?: string; error?: string };
      if (!response.ok) {
        setNotesError(data.error || "Unable to suggest notes right now.");
        return;
      }
      if (data.notes) {
        setDescription((prev) => (prev.trim() ? `${prev.trim()}\n${data.notes}` : data.notes!));
      }
    } catch {
      setNotesError("Network error while suggesting notes.");
    } finally {
      setIsSuggestingNotes(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id="task-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {editingTask ? "Edit Task" : "Add Task"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          {/* Task Title */}
          <div>
            <label htmlFor="task-title-input" className="block text-sm font-medium text-slate-800">
              Title <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError && e.target.value.trim()) {
                  setTitleError(null);
                }
              }}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? "task-title-error" : undefined}
              placeholder="e.g. Submit weekly engineering update"
              className={`mt-1.5 h-11 w-full rounded-lg border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                titleError
                  ? "border-red-500 focus:border-red-600 focus:ring-red-600/20"
                  : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
              }`}
            />
            {titleError && (
              <p id="task-title-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {titleError}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="task-description-input"
                className="block text-sm font-medium text-slate-800"
              >
                Description <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <button
                type="button"
                onClick={handleSuggestNotes}
                disabled={isSuggestingNotes}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60"
              >
                {isSuggestingNotes ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Suggesting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Suggest steps</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              id="task-description-input"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context, links, or sub-steps..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {notesError && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {notesError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Category */}
            <div>
              <label
                htmlFor="task-category-select"
                className="block text-sm font-medium text-slate-800"
              >
                Category
              </label>
              <select
                id="task-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label
                htmlFor="task-priority-select"
                className="block text-sm font-medium text-slate-800"
              >
                Priority
              </label>
              <select
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label
                htmlFor="task-duedate-input"
                className="block text-sm font-medium text-slate-800"
              >
                Due Date
              </label>
              <input
                id="task-duedate-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {editingTask ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
