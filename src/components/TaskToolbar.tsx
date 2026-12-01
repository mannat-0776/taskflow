import React from "react";
import { ArrowUpDown, Search, X } from "lucide-react";
import { TaskCategory, TaskSortOption, TaskStatusFilter } from "../types/task";

interface TaskToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: TaskStatusFilter;
  onStatusFilterChange: (status: TaskStatusFilter) => void;
  categoryFilter: TaskCategory | "All";
  onCategoryFilterChange: (category: TaskCategory | "All") => void;
  sortOption: TaskSortOption;
  onSortChange: (sort: TaskSortOption) => void;
}

const STATUS_TABS: Array<{ value: TaskStatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
];

export const TaskToolbar: React.FC<TaskToolbarProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortOption,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search by title */}
        <div className="relative flex-1 md:max-w-sm">
          <label htmlFor="task-search-input" className="sr-only">
            Search tasks by title
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="task-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter Tabs */}
          <div
            role="group"
            aria-label="Filter tasks by status"
            className="inline-flex items-center rounded-lg bg-slate-100 p-1"
          >
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onStatusFilterChange(tab.value)}
                  aria-pressed={isActive}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Category filter dropdown */}
          <div className="flex items-center">
            <label htmlFor="category-filter-select" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter-select"
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value as TaskCategory | "All")}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="All">All Categories</option>
              <option value="Personal">Personal</option>
              <option value="Study">Study</option>
              <option value="Work">Work</option>
            </select>
          </div>

          {/* Sort dropdown */}
          <div className="relative flex items-center">
            <label htmlFor="task-sort-select" className="sr-only">
              Sort tasks
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="task-sort-select"
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
              className="h-10 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="default">Sort: Default</option>
              <option value="dueDateAsc">Due date: Earliest</option>
              <option value="dueDateDesc">Due date: Latest</option>
              <option value="priorityDesc">Priority: High to Low</option>
              <option value="priorityAsc">Priority: Low to High</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
