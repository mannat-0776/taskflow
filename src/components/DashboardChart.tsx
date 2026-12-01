import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { BarChart3, PieChart as PieIcon } from "lucide-react";
import { Task, TaskCategory } from "../types/task";

interface DashboardChartProps {
  tasks: Task[];
}

const CATEGORIES: TaskCategory[] = ["Personal", "Study", "Work"];

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  Personal: "#3b82f6", // blue-500
  Study: "#8b5cf6",    // purple-500
  Work: "#0ea5e9",     // sky-500
};

export const DashboardChart: React.FC<DashboardChartProps> = ({ tasks }) => {
  const [chartType, setChartType] = useState<"bar" | "pie">("bar");

  // Category distribution data with completed vs pending breakdown
  const categoryData = CATEGORIES.map((cat) => {
    const catTasks = tasks.filter((t) => t.category === cat);
    const completed = catTasks.filter((t) => t.completed).length;
    const pending = catTasks.filter((t) => !t.completed).length;
    return {
      category: cat,
      Completed: completed,
      Pending: pending,
      Total: catTasks.length,
    };
  });

  // Completion status data for pie chart
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;
  const statusData = [
    { name: "Completed", value: completedCount, color: "#10b981" }, // emerald-500
    { name: "Pending", value: pendingCount, color: "#3b82f6" },     // blue-500
  ];

  if (tasks.length === 0) {
    return (
      <section
        aria-label="Task Analytics"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 text-center"
      >
        <h2 className="font-display text-sm font-semibold text-slate-900">Task Analytics</h2>
        <p className="mt-1 text-xs text-slate-500">
          Add or load tasks to view category and completion distribution charts.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Task Analytics"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">Task Analytics & Distribution</h2>
          <p className="text-xs text-slate-500">Visualizing categories and completion status</p>
        </div>

        <div
          role="group"
          aria-label="Chart view switch"
          className="inline-flex items-center rounded-lg bg-slate-100 p-1"
        >
          <button
            type="button"
            onClick={() => setChartType("bar")}
            aria-pressed={chartType === "bar"}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              chartType === "bar"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Categories</span>
          </button>
          <button
            type="button"
            onClick={() => setChartType("pie")}
            aria-pressed={chartType === "pie"}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              chartType === "pie"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PieIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Status</span>
          </button>
        </div>
      </div>

      <div className="pt-4">
        {chartType === "bar" ? (
          <div className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "0.5rem",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  formatter={(value) => <span className="text-slate-700">{value}</span>}
                />
                <Bar dataKey="Pending" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={48} />
                <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 w-full sm:h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }: { name?: string; percent?: number }) =>
                    `${name ?? ""}: ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {statusData.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "0.5rem",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  formatter={(value) => <span className="text-slate-700">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center text-xs">
        <div>
          <span className="text-slate-500">Personal:</span>{" "}
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {tasks.filter((t) => t.category === "Personal").length}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Study:</span>{" "}
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {tasks.filter((t) => t.category === "Study").length}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Work:</span>{" "}
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {tasks.filter((t) => t.category === "Work").length}
          </span>
        </div>
      </div>
    </section>
  );
};
