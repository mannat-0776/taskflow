export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
}

export type ConnectionStatus = "pending" | "awaiting_confirmation" | "active" | "declined";

export interface Connection {
  id: string;
  user1Id: string;
  user2Id: string;
  status: ConnectionStatus;
  initiatedBy: string;
  code?: string; // 6-digit code if code invite
  expiresAt?: number;
  createdAt: string;
}

export interface Invitation {
  id: string;
  fromUserId: string;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  toUserId?: string;
  method: "email" | "code";
  code?: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

export type AssignmentStatus = "assigned" | "accepted" | "declined" | "completed";

export interface AssignedTask extends TaskExtension {
  assignedByUserId: string;
  assignedByName: string;
  assignedToUserId: string;
  assignmentStatus: AssignmentStatus;
}

import { TaskCategory, TaskPriority } from "./task";

export interface TaskExtension {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
