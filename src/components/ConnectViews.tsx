import React from "react";
import { Check, Mail, Share2, UserCheck, Users, X } from "lucide-react";
import { AssignedTask, Connection, Invitation, UserProfile } from "../types/connect";
import {
  getAssignedTasks,
  getConnections,
  getInvitations,
  getStoredUsers,
  saveAssignedTasks,
  saveConnections,
  saveInvitations,
} from "../utils/connectStorage";
import { formatTaskDueDate, getTodayLocalDate } from "../utils/taskLogic";

interface ConnectViewsProps {
  view: "assigned-to-me" | "assigned-by-me" | "invitations" | "connected-users";
  currentUser: UserProfile;
  onRefresh: () => void;
  onOpenInviteModal: () => void;
  onOpenAssignModal: () => void;
}

export const ConnectViews: React.FC<ConnectViewsProps> = ({
  view,
  currentUser,
  onRefresh,
  onOpenInviteModal,
  onOpenAssignModal,
}) => {
  const allUsers = getStoredUsers();
  const assignedTasks = getAssignedTasks();
  const connections = getConnections();
  const invitations = getInvitations();
  const today = getTodayLocalDate();

  // Status badge styling helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "assigned":
      case "pending":
        return <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 border border-amber-200">Pending Invitation</span>;
      case "awaiting_confirmation":
        return <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 border border-blue-200">Awaiting Confirmation</span>;
      case "active":
        return <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">Active Connection</span>;
      case "accepted":
        return <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 border border-blue-200">Assigned</span>;
      case "completed":
        return <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">Completed</span>;
      case "declined":
        return <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-800 border border-red-200">Declined</span>;
      default:
        return <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{status}</span>;
    }
  };

  // --- Handlers ---
  const handleUpdateAssignmentStatus = (taskId: string, newStatus: AssignedTask["assignmentStatus"], completed = false) => {
    const updated = assignedTasks.map((t) =>
      t.id === taskId ? { ...t, assignmentStatus: newStatus, completed, updatedAt: new Date().toISOString() } : t
    );
    saveAssignedTasks(updated);
    onRefresh();
  };

  const handleAcceptInvite = (inviteId: string) => {
    const updatedInv = invitations.map((inv) =>
      inv.id === inviteId ? { ...inv, status: "accepted" as const } : inv
    );
    saveInvitations(updatedInv);

    // Also activate connection
    const invite = invitations.find((i) => i.id === inviteId);
    if (invite) {
      const updatedConn = connections.map((c) =>
        c.user1Id === invite.fromUserId && (c.user2Id === currentUser.id || c.user2Id === "pending-email")
          ? { ...c, user2Id: currentUser.id, status: "active" as const }
          : c
      );
      saveConnections(updatedConn);
    }
    onRefresh();
  };

  const handleDeclineInvite = (inviteId: string) => {
    const updatedInv = invitations.map((inv) =>
      inv.id === inviteId ? { ...inv, status: "declined" as const } : inv
    );
    saveInvitations(updatedInv);
    onRefresh();
  };

  // --- Render Views ---
  if (view === "assigned-to-me") {
    const tasksForMe = assignedTasks.filter((t) => t.assignedToUserId === currentUser.id);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Assigned to Me</h2>
            <p className="text-xs text-slate-500">Tasks assigned by your connected collaborators</p>
          </div>
          <button
            type="button"
            onClick={onOpenAssignModal}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            Assign Task
          </button>
        </div>

        {tasksForMe.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <UserCheck className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">No tasks assigned to you</h3>
            <p className="mt-1 text-xs text-slate-500">When collaborators assign tasks to you, they will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasksForMe.map((t) => {
              const assigner = allUsers.find((u) => u.id === t.assignedByUserId);
              return (
                <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{t.title}</h3>
                      {getStatusBadge(t.assignmentStatus)}
                      <span className="text-xs text-slate-500">· {t.category} · {t.priority} priority</span>
                    </div>
                    {t.description && <p className="text-xs text-slate-600">{t.description}</p>}
                    <p className="text-xs text-slate-500 font-mono">
                      Assigned by <span className="font-medium text-slate-700">{assigner?.name || t.assignedByName}</span> · Due: {formatTaskDueDate(t.dueDate, today)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {t.assignmentStatus === "assigned" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleUpdateAssignmentStatus(t.id, "accepted", false)}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateAssignmentStatus(t.id, "declined", false)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {t.assignmentStatus === "accepted" && (
                      <button
                        type="button"
                        onClick={() => handleUpdateAssignmentStatus(t.id, "completed", true)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 flex items-center gap-1.5"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Mark Complete</span>
                      </button>
                    )}
                    {t.assignmentStatus === "completed" && (
                      <span className="text-xs font-medium text-emerald-700">Completed ✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (view === "assigned-by-me") {
    const tasksByMe = assignedTasks.filter((t) => t.assignedByUserId === currentUser.id);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Assigned by Me</h2>
            <p className="text-xs text-slate-500">Tasks you have assigned to collaborators</p>
          </div>
          <button
            type="button"
            onClick={onOpenAssignModal}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            Assign Task
          </button>
        </div>

        {tasksByMe.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <Share2 className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">You haven't assigned any tasks yet</h3>
            <p className="mt-1 text-xs text-slate-500">Collaborate with peers by assigning tasks directly to them.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasksByMe.map((t) => {
              const assignee = allUsers.find((u) => u.id === t.assignedToUserId);
              return (
                <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{t.title}</h3>
                      {getStatusBadge(t.assignmentStatus)}
                      <span className="text-xs text-slate-500">· {t.category}</span>
                    </div>
                    {t.description && <p className="text-xs text-slate-600">{t.description}</p>}
                    <p className="text-xs text-slate-500 font-mono">
                      Assigned to <span className="font-medium text-slate-700">{assignee?.name || t.assignedToUserId}</span> · Due: {formatTaskDueDate(t.dueDate, today)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (view === "invitations") {
    const myInvites = invitations.filter((i) => i.toEmail === currentUser.email);
    const sentInvites = invitations.filter((i) => i.fromUserId === currentUser.id);

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Invitations</h2>
            <p className="text-xs text-slate-500">Manage incoming and outgoing connection requests</p>
          </div>
          <button
            type="button"
            onClick={onOpenInviteModal}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            Invite User
          </button>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Incoming Invitations</h3>
          {myInvites.length === 0 ? (
            <p className="text-xs text-slate-500">No pending incoming invitations.</p>
          ) : (
            <div className="space-y-2">
              {myInvites.map((inv) => (
                <div key={inv.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Invitation from {inv.fromName} ({inv.fromEmail})</p>
                    <p className="text-xs text-slate-500 mt-0.5">Status: <span className="font-medium capitalize">{inv.status}</span></p>
                  </div>
                  {inv.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAcceptInvite(inv.id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeclineInvite(inv.id)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 border-t border-slate-200 pt-6">
          <h3 className="text-sm font-semibold text-slate-800">Sent Invitations</h3>
          {sentInvites.length === 0 ? (
            <p className="text-xs text-slate-500">No sent invitations.</p>
          ) : (
            <div className="space-y-2">
              {sentInvites.map((inv) => (
                <div key={inv.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Sent to {inv.toEmail}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Status: <span className="font-medium capitalize">{inv.status}</span></p>
                  </div>
                  {getStatusBadge(inv.status)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === "connected-users") {
    const activeConns = connections.filter(
      (c) => c.status === "active" && (c.user1Id === currentUser.id || c.user2Id === currentUser.id)
    );

    const connectedUserIds = new Set(
      activeConns.map((c) => (c.user1Id === currentUser.id ? c.user2Id : c.user1Id))
    );
    const connectedProfiles = allUsers.filter((u) => connectedUserIds.has(u.id));

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Connected Users</h2>
            <p className="text-xs text-slate-500">Collaborators connected to your TaskFlow account</p>
          </div>
          <button
            type="button"
            onClick={onOpenInviteModal}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            Invite User
          </button>
        </div>

        {connectedProfiles.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <Users className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">No active connections yet</h3>
            <p className="mt-1 text-xs text-slate-500">Invite a collaborator via email or invite code to start working together.</p>
            <div className="mt-4">
              <button
                type="button"
                onClick={onOpenInviteModal}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                Connect Now
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {connectedProfiles.map((u) => (
              <div key={u.id} className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full text-white font-bold text-sm ${u.avatarColor}`}>
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{u.name}</h3>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                </div>
                <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
                  Connected
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
};
