import { AssignedTask, Connection, Invitation, UserProfile } from "../types/connect";

const USERS_KEY = "taskflow_connect_users_v1";
const CURRENT_USER_KEY = "taskflow_connect_current_user_v1";
const CONNECTIONS_KEY = "taskflow_connect_connections_v1";
const INVITATIONS_KEY = "taskflow_connect_invitations_v1";
const ASSIGNED_TASKS_KEY = "taskflow_connect_assigned_tasks_v1";

export const DEFAULT_USERS: UserProfile[] = [
  {
    id: "user-alex",
    name: "Alex Morgan",
    email: "alex@taskflow.app",
    avatarColor: "bg-blue-600",
  },
  {
    id: "user-taylor",
    name: "Taylor Smith",
    email: "taylor@taskflow.app",
    avatarColor: "bg-purple-600",
  },
  {
    id: "user-jordan",
    name: "Jordan Lee",
    email: "jordan@taskflow.app",
    avatarColor: "bg-emerald-600",
  },
];

export function getStoredUsers(): UserProfile[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

export function getCurrentUser(): UserProfile {
  const users = getStoredUsers();
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (raw) {
      const found = users.find((u) => u.id === raw);
      if (found) return found;
    }
  } catch {
    // ignore
  }
  return users[0];
}

export function setCurrentUser(userId: string): void {
  try {
    window.localStorage.setItem(CURRENT_USER_KEY, userId);
  } catch {
    // ignore
  }
}

export function registerUser(name: string, email: string): UserProfile {
  const users = getStoredUsers();
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    setCurrentUser(existing.id);
    return existing;
  }
  const colors = ["bg-blue-600", "bg-purple-600", "bg-emerald-600", "bg-amber-600", "bg-rose-600"];
  const newUser: UserProfile = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    avatarColor: colors[users.length % colors.length],
  };
  const updated = [...users, newUser];
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(updated));
    setCurrentUser(newUser.id);
  } catch {
    // ignore
  }
  return newUser;
}

export function getConnections(): Connection[] {
  try {
    const raw = window.localStorage.getItem(CONNECTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConnections(connections: Connection[]): void {
  try {
    window.localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(connections));
    window.dispatchEvent(new Event("taskflow_connect_storage_sync"));
  } catch {
    // ignore
  }
}

export function getInvitations(): Invitation[] {
  try {
    const raw = window.localStorage.getItem(INVITATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInvitations(invitations: Invitation[]): void {
  try {
    window.localStorage.setItem(INVITATIONS_KEY, JSON.stringify(invitations));
    window.dispatchEvent(new Event("taskflow_connect_storage_sync"));
  } catch {
    // ignore
  }
}

export function getAssignedTasks(): AssignedTask[] {
  try {
    const raw = window.localStorage.getItem(ASSIGNED_TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAssignedTasks(tasks: AssignedTask[]): void {
  try {
    window.localStorage.setItem(ASSIGNED_TASKS_KEY, JSON.stringify(tasks));
    window.dispatchEvent(new Event("taskflow_connect_storage_sync"));
  } catch {
    // ignore
  }
}
