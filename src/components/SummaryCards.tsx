import React from "react";
import { TaskSummary } from "../types/task";

interface SummaryCardsProps {
  summary: TaskSummary;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary }) => {
  const cards = [
    {
      label: "Total Tasks",
      value: summary.total,
      detail: summary.total === 1 ? "1 task tracked" : `${summary.total} tasks tracked`,
      accentClass: "text-slate-900",
    },
    {
      label: "Completed",
      value: summary.completed,
      detail: `${summary.completionRate}% done`,
      accentClass: "text-emerald-700",
    },
    {
      label: "Pending",
      value: summary.pending,
      detail: summary.pending === 1 ? "1 remaining" : `${summary.pending} remaining`,
      accentClass: "text-blue-700",
    },
    {
      label: "Due Today",
      value: summary.dueToday,
      detail: summary.dueToday === 0 ? "Clear for today" : "Scheduled today",
      accentClass: summary.dueToday > 0 ? "text-amber-700" : "text-slate-900",
    },
  ];

  return (
    <section aria-label="Task summary" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p
              className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${card.accentClass}`}
            >
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{card.detail}</p>
          </div>
        ))}
      </div>

      {/* Completion progress indicator calculated directly from stored tasks */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:px-5 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-medium text-slate-900">Completion Progress</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {summary.completed} of {summary.total} {summary.total === 1 ? "task" : "tasks"} completed
            </span>
          </div>
          <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
            {summary.completionRate}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Overall task completion"
          aria-valuenow={summary.completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-[width] duration-300 ease-out"
            style={{ width: `${summary.completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
};
