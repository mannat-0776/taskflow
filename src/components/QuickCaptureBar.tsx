import React, { useState } from "react";
import { Loader2, Zap } from "lucide-react";
import { TaskFormValues } from "../types/task";
import { getTodayLocalDate } from "../utils/taskLogic";

interface QuickCaptureBarProps {
  onQuickCreate: (values: TaskFormValues) => void;
}

export const QuickCaptureBar: React.FC<QuickCaptureBarProps> = ({ onQuickCreate }) => {
  const [input, setInput] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setErrorMessage("Enter a short task note, e.g. \"Finish lab report tomorrow high priority study\".");
      return;
    }

    setIsParsing(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/tasks/quick-parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: trimmed,
          todayDate: getTodayLocalDate(),
        }),
      });

      const payload = (await response.json()) as Partial<TaskFormValues> & { error?: string };

      if (!response.ok) {
        setErrorMessage(payload.error || "Unable to parse task automatically. Use Add Task for manual entry.");
        return;
      }

      onQuickCreate({
        title: payload.title?.trim() || trimmed,
        description: payload.description?.trim() || "",
        category: payload.category || "Personal",
        priority: payload.priority || "Medium",
        dueDate: payload.dueDate || "",
      });
      setInput("");
    } catch {
      setErrorMessage("Network error while parsing. You can use Add Task to create it manually.");
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <section
      aria-label="Quick task capture"
      className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label htmlFor="quick-capture-input" className="sr-only">
          Quick add task with natural language
        </label>
        <div className="relative flex-1">
          <Zap
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600"
            aria-hidden="true"
          />
          <input
            id="quick-capture-input"
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            disabled={isParsing}
            placeholder='Quick add: e.g. "Prepare slides for Monday work high priority"'
            className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
          />
        </div>
        <button
          type="submit"
          disabled={isParsing}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 text-sm font-medium text-blue-700 transition-colors duration-150 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
        >
          {isParsing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Parsing...</span>
            </>
          ) : (
            <>
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>Instant Add</span>
            </>
          )}
        </button>
      </form>
      {errorMessage && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {errorMessage}
        </p>
      )}
    </section>
  );
};
