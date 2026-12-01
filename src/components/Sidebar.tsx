import React from "react";
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Settings,
  Sparkles,
  Trash2,
  User,
  Users,
  UserCheck,
  Share2,
  X,
} from "lucide-react";
import { SidebarNavView, Task, TaskCategory } from "../types/task";
import { UserProfile } from "../types/connect";
import { getTodayLocalDate, isTaskDueToday } from "../utils/taskLogic";

export type AppNavView =
  | "dashboard"
  | "my-tasks"
  | SidebarNavView
  | "team-connect"
  | "assigned-to-me"
  | "assigned-by-me"
  | "invitations"
  | "connected-users"
  | "chat"
  | "files"
  | "profile";

interface SidebarProps {
  tasks: Task[];
  activeView: AppNavView;
  onSelectView: (view: AppNavView) => void;
  hasSampleTasks: boolean;
  onClearSampleTasks: () => void;
  onLoadSampleTasks: () => void;
  currentUser: UserProfile;
  onOpenAuthModal: () => void;
  onOpenInviteModal: () => void;
  onOpenAssignModal: () => void;
  assignedToMeCount: number;
  assignedByMeCount: number;
  invitationsCount: number;
  connectedUsersCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function TaskFlowLogo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-blue-600"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M7.5 12.25L10.5 15.25L16.75 8.75"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const Sidebar: React.FC<SidebarProps> = ({
  tasks,
  activeView,
  onSelectView,
  hasSampleTasks,
  onClearSampleTasks,
  onLoadSampleTasks,
  currentUser,
  onOpenAuthModal,
  onOpenInviteModal,
  onOpenAssignModal,
  assignedToMeCount,
  assignedByMeCount,
  invitationsCount,
  connectedUsersCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const today = getTodayLocalDate();

  const counts = {
    all: tasks.length,
    today: tasks.filter((t) => isTaskDueToday(t, today)).length,
    pending: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const mainNavItems: Array<{
    id: AppNavView;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> },
    { id: "my-tasks", label: "My Tasks", icon: <Layers className="h-4 w-4" aria-hidden="true" />, count: counts.all },
    { id: "team-connect", label: "Team / Connect", icon: <Users className="h-4 w-4" aria-hidden="true" />, count: invitationsCount + connectedUsersCount },
    { id: "chat", label: "Chat", icon: <MessageSquare className="h-4 w-4" aria-hidden="true" /> },
    { id: "files", label: "Files", icon: <FileText className="h-4 w-4" aria-hidden="true" /> },
    { id: "profile", label: "Profile / Settings", icon: <Settings className="h-4 w-4" aria-hidden="true" /> },
  ];

  const handleSelect = (view: AppNavView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <TaskFlowLogo />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              TaskFlow
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* User Account Bar */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white text-xs font-bold ${currentUser.avatarColor}`}
              >
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onOpenAuthModal();
                onCloseMobile();
              }}
              title="Switch account / Sign in"
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
            >
              Switch
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 pt-2 border-t border-slate-200/60">
            <button
              type="button"
              onClick={() => {
                onOpenInviteModal();
                onCloseMobile();
              }}
              className="flex-1 rounded-md bg-blue-600 px-2 py-1 text-center text-[11px] font-medium text-white hover:bg-blue-700 whitespace-nowrap"
            >
              + Invite
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAssignModal();
                onCloseMobile();
              }}
              className="flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-center text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Assign
            </button>
          </div>
        </div>

        <nav aria-label="Main Navigation" className="space-y-6">
          <div>
            <p className="px-2.5 pb-2 text-xs font-medium text-slate-500">Navigation</p>
            <ul className="space-y-1">
              {mainNavItems.map((item) => {
                const isActive = activeView === item.id || (item.id === "my-tasks" && ["all", "today", "pending", "completed", "Personal", "Study", "Work"].includes(activeView)) || (item.id === "team-connect" && ["team-connect", "assigned-to-me", "assigned-by-me", "invitations", "connected-users"].includes(activeView));
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={isActive ? "text-blue-600" : "text-slate-400"}>{item.icon}</span>
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === "number" && item.count > 0 && (
                        <span className={`font-mono text-xs tabular-nums rounded-full px-1.5 py-0.2 ${isActive ? "bg-blue-200 text-blue-800" : "bg-slate-200 text-slate-700"}`}>
                          {item.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>

      <div className="border-t border-slate-200 pt-4">
        {hasSampleTasks ? (
          <button
            type="button"
            onClick={() => {
              onClearSampleTasks();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Trash2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Clear sample tasks</span>
          </button>
        ) : tasks.length === 0 ? (
          <button
            type="button"
            onClick={() => {
              onLoadSampleTasks();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            <span>Load sample tasks</span>
          </button>
        ) : (
          <p className="px-2 text-[11px] text-slate-500">
            TaskFlow modules loaded successfully.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="fixed inset-0 bg-slate-900/30" onClick={onCloseMobile} aria-hidden="true" />
          <div className="relative z-50 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-lg">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
