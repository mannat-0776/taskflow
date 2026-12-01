import { useEffect, useMemo, useState } from "react";
import { Menu, Plus } from "lucide-react";
import { AssignTaskModal } from "./components/AssignTaskModal";
import { ChatView } from "./components/ChatView";
import { ConnectAuthModal } from "./components/ConnectAuthModal";
import { ConnectInviteModal } from "./components/ConnectInviteModal";
import { ConnectViews } from "./components/ConnectViews";
import { DashboardChart } from "./components/DashboardChart";
import { DeleteConfirmModal } from "./components/DeleteConfirmModal";
import { FilesView } from "./components/FilesView";
import { LandingPage } from "./components/LandingPage";
import { ProfileView } from "./components/ProfileView";
import { QuickCaptureBar } from "./components/QuickCaptureBar";
import { SEO } from "./components/SEO";
import { AppNavView, Sidebar, TaskFlowLogo } from "./components/Sidebar";
import { SummaryCards } from "./components/SummaryCards";
import { TaskList } from "./components/TaskList";
import { TaskModal } from "./components/TaskModal";
import { TaskToolbar } from "./components/TaskToolbar";
import { createSampleTasks } from "./data/sampleTasks";
import { UserProfile } from "./types/connect";
import {
  Task,
  TaskCategory,
  TaskFormValues,
  TaskSortOption,
  TaskStatusFilter,
} from "./types/task";
import {
  getCurrentUser,
  getAssignedTasks,
  getConnections,
  getInvitations,
  getStoredUsers,
} from "./utils/connectStorage";
import {
  calculateTaskSummary,
  createTaskId,
  filterTasks,
  formatHeaderDate,
  getTodayLocalDate,
  sortTasks,
} from "./utils/taskLogic";
import { loadTasksFromStorage, saveTasksToStorage } from "./utils/taskStorage";

type AppRoute = "landing" | "dashboard" | "login" | "signup";

function getInitialRoute(): AppRoute {
  const hash = window.location.hash.replace("#", "");
  if (hash === "dashboard" || hash === "login" || hash === "signup") {
    return hash;
  }
  const path = window.location.pathname;
  if (path === "/dashboard") return "dashboard";
  if (path === "/login") return "login";
  if (path === "/signup") return "signup";
  return "landing";
}

function getViewHeading(view: AppNavView): string {
  switch (view) {
    case "dashboard":
      return "Dashboard Overview";
    case "my-tasks":
      return "My Tasks";
    case "today":
      return "Due Today";
    case "pending":
      return "Pending Tasks";
    case "completed":
      return "Completed Tasks";
    case "Personal":
    case "Study":
    case "Work":
      return `${view} Tasks`;
    case "team-connect":
    case "connected-users":
      return "Team / Connect";
    case "assigned-to-me":
      return "Assigned to Me";
    case "assigned-by-me":
      return "Assigned by Me";
    case "invitations":
      return "Invitations";
    case "chat":
      return "Team Chat";
    case "files":
      return "File Management";
    case "profile":
      return "Profile & Settings";
    case "all":
    default:
      return "All Tasks";
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);

  const [initialStorageState] = useState(() => loadTasksFromStorage());
  const [tasks, setTasks] = useState<Task[]>(initialStorageState.tasks);
  const [storageNotice, setStorageNotice] = useState<boolean>(
    initialStorageState.recoveredFromInvalidData
  );

  // Connect state
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => getCurrentUser());
  const [assignedTasksVersion, setAssignedTasksVersion] = useState(0);
  const [connectionsVersion, setConnectionsVersion] = useState(0);

  // Navigation & filters
  const [activeView, setActiveView] = useState<AppNavView>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | "All">("All");
  const [dueTodayOnly, setDueTodayOnly] = useState(false);
  const [sortOption, setSortOption] = useState<TaskSortOption>("default");

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(route === "login" || route === "signup");
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Sync route changes with hash
  useEffect(() => {
    const handleHashChange = () => {
      const h = window.location.hash.replace("#", "") as AppRoute;
      if (h === "landing" || h === "dashboard" || h === "login" || h === "signup") {
        setRoute(h);
        if (h === "login" || h === "signup") setIsAuthModalOpen(true);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.location.hash = nextRoute;
    if (nextRoute === "login" || nextRoute === "signup") {
      setIsAuthModalOpen(true);
    }
  };

  // Listen for storage sync
  useEffect(() => {
    const handleSync = () => {
      setAssignedTasksVersion((v) => v + 1);
      setConnectionsVersion((v) => v + 1);
    };
    window.addEventListener("taskflow_connect_storage_sync", handleSync);
    window.addEventListener("taskflow_profile_sync", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("taskflow_connect_storage_sync", handleSync);
      window.removeEventListener("taskflow_profile_sync", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Persist local tasks
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  const today = getTodayLocalDate();
  const formattedDate = useMemo(() => formatHeaderDate(), []);
  const summary = useMemo(() => calculateTaskSummary(tasks, today), [tasks, today]);

  // Connect counts for sidebar
  const assignedTasksList = useMemo(() => getAssignedTasks(), [assignedTasksVersion]);
  const connectionsList = useMemo(() => getConnections(), [connectionsVersion]);
  const invitationsList = useMemo(() => getInvitations(), [connectionsVersion]);

  const assignedToMeCount = useMemo(
    () => assignedTasksList.filter((t) => t.assignedToUserId === currentUser.id && t.assignmentStatus === "assigned").length,
    [assignedTasksList, currentUser.id]
  );
  const assignedByMeCount = useMemo(
    () => assignedTasksList.filter((t) => t.assignedByUserId === currentUser.id).length,
    [assignedTasksList, currentUser.id]
  );
  const invitationsCount = useMemo(
    () => invitationsList.filter((i) => i.toEmail === currentUser.email && i.status === "pending").length,
    [invitationsList, currentUser.email]
  );
  const connectedUsersCount = useMemo(() => {
    const activeConns = connectionsList.filter(
      (c) => c.status === "active" && (c.user1Id === currentUser.id || c.user2Id === currentUser.id)
    );
    return new Set(activeConns.map((c) => (c.user1Id === currentUser.id ? c.user2Id : c.user1Id))).size;
  }, [connectionsList, currentUser.id]);

  const connectedUsersProfiles = useMemo(() => {
    const activeConns = connectionsList.filter(
      (c) => c.status === "active" && (c.user1Id === currentUser.id || c.user2Id === currentUser.id)
    );
    const ids = new Set(activeConns.map((c) => (c.user1Id === currentUser.id ? c.user2Id : c.user1Id)));
    return getStoredUsers().filter((u) => ids.has(u.id));
  }, [connectionsList, currentUser.id]);

  const filteredAndSortedTasks = useMemo(() => {
    const filtered = filterTasks(
      tasks,
      {
        searchQuery,
        statusFilter,
        categoryFilter,
        dueTodayOnly,
      },
      today
    );
    return sortTasks(filtered, sortOption);
  }, [tasks, searchQuery, statusFilter, categoryFilter, dueTodayOnly, sortOption, today]);

  const hasSampleTasks = useMemo(() => tasks.some((t) => t.isSample), [tasks]);
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    categoryFilter !== "All" ||
    dueTodayOnly;

  const handleSelectSidebarView = (view: AppNavView) => {
    setActiveView(view);
    if (view === "team-connect") {
      setActiveView("connected-users");
    }
    if (view === "my-tasks") {
      setActiveView("all");
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("All");
    setDueTodayOnly(false);
  };

  const handleCreateTask = (values: TaskFormValues) => {
    const nowIso = new Date().toISOString();
    const newTask: Task = {
      id: createTaskId(),
      title: values.title,
      description: values.description,
      category: values.category,
      priority: values.priority,
      dueDate: values.dueDate,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      isSample: false,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleSaveTaskModal = (values: TaskFormValues) => {
    const nowIso = new Date().toISOString();
    if (editingTask) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                title: values.title,
                description: values.description,
                category: values.category,
                priority: values.priority,
                dueDate: values.dueDate,
                updatedAt: nowIso,
                isSample: false,
              }
            : task
        )
      );
    } else {
      handleCreateTask(values);
    }
    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleToggleComplete = (id: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              updatedAt: nowIso,
            }
          : task
      )
    );
  };

  const handleConfirmDelete = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setTaskToDelete(null);
  };

  const handleClearSampleTasks = () => {
    setTasks((prev) => prev.filter((task) => !task.isSample));
  };

  const handleLoadSampleTasks = () => {
    const samples = createSampleTasks();
    setTasks((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const freshSamples = samples.filter((s) => !existingIds.has(s.id));
      return [...prev, ...freshSamples];
    });
  };

  const openAddModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  // If route is landing, render the public landing page
  if (route === "landing") {
    return (
      <>
        <LandingPage onNavigate={handleNavigate} />
        <ConnectAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onUserChanged={(u) => {
            setCurrentUser(u);
            setIsAuthModalOpen(false);
            handleNavigate("dashboard");
          }}
        />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        tasks={tasks}
        activeView={activeView}
        onSelectView={handleSelectSidebarView}
        hasSampleTasks={hasSampleTasks}
        onClearSampleTasks={handleClearSampleTasks}
        onLoadSampleTasks={handleLoadSampleTasks}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenInviteModal={() => setIsInviteModalOpen(true)}
        onOpenAssignModal={() => setIsAssignModalOpen(true)}
        assignedToMeCount={assignedToMeCount}
        assignedByMeCount={assignedByMeCount}
        invitationsCount={invitationsCount}
        connectedUsersCount={connectedUsersCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:z-30">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2 lg:hidden cursor-pointer" onClick={() => handleNavigate("landing")}>
                <TaskFlowLogo />
                <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
                  TaskFlow
                </span>
              </div>

              <div className="hidden min-w-0 lg:block">
                <div className="flex items-center gap-3">
                  <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 truncate">
                    {getViewHeading(activeView)}
                  </h1>
                  <button
                    type="button"
                    onClick={() => handleNavigate("landing")}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Home / Landing
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  {formattedDate} · Signed in as <span className="font-medium text-slate-700">{currentUser.name}</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(true)}
                className="hidden sm:inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <span>Connect</span>
              </button>

              {/* Profile Dropdown / Button in Header */}
              <div className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => setActiveView("profile")}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  title="Profile & Settings"
                >
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-white text-[10px] font-bold ${currentUser.avatarColor}`}>
                    {currentUser.name.charAt(0)}
                  </div>
                  <span className="hidden sm:inline">{currentUser.name}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 lg:hidden">
            <h1 className="font-display text-sm font-semibold text-slate-900">
              {getViewHeading(activeView)}
            </h1>
            <button
              type="button"
              onClick={() => handleNavigate("landing")}
              className="text-xs text-blue-600 font-medium"
            >
              Home
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
          <SEO
            title={getViewHeading(activeView)}
            description={`TaskFlow ${getViewHeading(activeView)} — Organize daily tasks, manage documents, and collaborate with your team.`}
          />
          {storageNotice && (
            <div role="status" className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <p>Invalid saved task data in browser storage was safely reset.</p>
              <button type="button" onClick={() => setStorageNotice(false)} className="text-amber-800 font-medium">Dismiss</button>
            </div>
          )}

          {activeView === "dashboard" && (
            <>
              <SummaryCards summary={summary} />
              <DashboardChart tasks={tasks} />
              <QuickCaptureBar onQuickCreate={handleCreateTask} />
              <TaskToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={(nextStatus) => {
                  setDueTodayOnly(false);
                  setStatusFilter(nextStatus);
                }}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={(nextCategory) => {
                  setDueTodayOnly(false);
                  setCategoryFilter(nextCategory);
                }}
                sortOption={sortOption}
                onSortChange={setSortOption}
              />
              <TaskList
                tasks={filteredAndSortedTasks}
                totalTaskCount={tasks.length}
                hasActiveFilters={hasActiveFilters}
                onToggleComplete={handleToggleComplete}
                onEditTask={openEditModal}
                onRequestDeleteTask={setTaskToDelete}
                onOpenAddModal={openAddModal}
                onClearFilters={handleClearFilters}
                onLoadSampleTasks={handleLoadSampleTasks}
              />
            </>
          )}

          {(activeView === "all" || activeView === "today" || activeView === "pending" || activeView === "completed" || activeView === "Personal" || activeView === "Study" || activeView === "Work") && (
            <>
              <TaskToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={(nextStatus) => {
                  setDueTodayOnly(false);
                  setStatusFilter(nextStatus);
                }}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={(nextCategory) => {
                  setDueTodayOnly(false);
                  setCategoryFilter(nextCategory);
                }}
                sortOption={sortOption}
                onSortChange={setSortOption}
              />
              <TaskList
                tasks={filteredAndSortedTasks}
                totalTaskCount={tasks.length}
                hasActiveFilters={hasActiveFilters}
                onToggleComplete={handleToggleComplete}
                onEditTask={openEditModal}
                onRequestDeleteTask={setTaskToDelete}
                onOpenAddModal={openAddModal}
                onClearFilters={handleClearFilters}
                onLoadSampleTasks={handleLoadSampleTasks}
              />
            </>
          )}

          {(activeView === "assigned-to-me" || activeView === "assigned-by-me" || activeView === "invitations" || activeView === "connected-users") && (
            <ConnectViews
              view={activeView as any}
              currentUser={currentUser}
              onRefresh={() => {
                setAssignedTasksVersion((v) => v + 1);
                setConnectionsVersion((v) => v + 1);
              }}
              onOpenInviteModal={() => setIsInviteModalOpen(true)}
              onOpenAssignModal={() => setIsAssignModalOpen(true)}
            />
          )}

          {activeView === "chat" && (
            <ChatView currentUser={currentUser} tasks={tasks} />
          )}

          {activeView === "files" && (
            <FilesView tasks={tasks} />
          )}

          {activeView === "profile" && (
            <ProfileView currentUser={currentUser} onProfileUpdated={() => setAssignedTasksVersion((v) => v + 1)} />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        defaultCategory={categoryFilter !== "All" ? categoryFilter : "Personal"}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTaskModal}
      />

      <DeleteConfirmModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <ConnectAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onUserChanged={(u) => {
          setCurrentUser(u);
          setIsAuthModalOpen(false);
          handleNavigate("dashboard");
        }}
      />

      <ConnectInviteModal
        isOpen={isInviteModalOpen}
        currentUser={currentUser}
        onClose={() => setIsInviteModalOpen(false)}
        onUpdate={() => setConnectionsVersion((v) => v + 1)}
      />

      <AssignTaskModal
        isOpen={isAssignModalOpen}
        currentUser={currentUser}
        connectedUsers={connectedUsersProfiles}
        onClose={() => setIsAssignModalOpen(false)}
        onAssigned={() => setAssignedTasksVersion((v) => v + 1)}
      />
    </div>
  );
}
