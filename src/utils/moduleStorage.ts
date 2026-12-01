import { ChatMessage, Conversation, TaskFile, UserProfileDetails } from "../types/modules";

const PROFILE_KEY = "taskflow_user_profile_v1";
const FILES_KEY = "taskflow_files_v1";
const MESSAGES_KEY = "taskflow_chat_messages_v1";
const CONVERSATIONS_KEY = "taskflow_chat_conversations_v1";

export function getStoredProfile(userId = "user-alex"): UserProfileDetails {
  try {
    const raw = window.localStorage.getItem(`${PROFILE_KEY}_${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }

  const defaultProfile: UserProfileDetails = {
    id: userId,
    fullName: userId === "user-alex" ? "Alex Morgan" : userId === "user-taylor" ? "Taylor Smith" : "Jordan Lee",
    displayName: userId === "user-alex" ? "AlexM" : userId === "user-taylor" ? "TaylorS" : "JordanL",
    email: `${userId.replace("user-", "")}@taskflow.app`,
    bio: "Product engineer and productivity enthusiast.",
    phoneNumber: "+1 (555) 019-2834",
    createdAt: "2026-01-15T08:00:00.000Z",
  };
  return defaultProfile;
}

export function saveStoredProfile(profile: UserProfileDetails): void {
  try {
    window.localStorage.setItem(`${PROFILE_KEY}_${profile.id}`, JSON.stringify(profile));
    window.dispatchEvent(new Event("taskflow_profile_sync"));
  } catch {
    // ignore
  }
}

export function getStoredFiles(): TaskFile[] {
  try {
    const raw = window.localStorage.getItem(FILES_KEY);
    if (!raw) {
      const initialFiles: TaskFile[] = [
        {
          id: "file-1",
          name: "Q4_Project_Milestones.csv",
          size: 2450,
          type: "text/csv",
          uploadedAt: new Date(Date.now() - 86400000).toISOString(),
          contentSnippet: "Milestone,Owner,Status,Due\nRoadmap,Engineering,Complete,2026-11-30\nBeta Launch,Product,In Progress,2026-12-15",
        },
        {
          id: "file-2",
          name: "Sprint_Architecture_Overview.txt",
          size: 1120,
          type: "text/plain",
          uploadedAt: new Date(Date.now() - 43200000).toISOString(),
          contentSnippet: "TaskFlow Architecture Notes:\n1. Server-side Gemini API proxy routes.\n2. Local storage persistence & sync.\n3. Secure file management module.",
        },
      ];
      window.localStorage.setItem(FILES_KEY, JSON.stringify(initialFiles));
      return initialFiles;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredFiles(files: TaskFile[]): void {
  try {
    window.localStorage.setItem(FILES_KEY, JSON.stringify(files));
    window.dispatchEvent(new Event("taskflow_files_sync"));
  } catch {
    // ignore
  }
}

export function getStoredConversations(currentUserId: string): Conversation[] {
  try {
    const raw = window.localStorage.getItem(`${CONVERSATIONS_KEY}_${currentUserId}`);
    if (!raw) {
      const initialConvs: Conversation[] = [
        {
          id: "conv-taylor",
          participantIds: [currentUserId, "user-taylor"],
          participantNames: ["Alex Morgan", "Taylor Smith"],
          lastMessage: "Let's review the milestone deliverables tomorrow.",
          lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
          unreadCount: 1,
        },
      ];
      window.localStorage.setItem(`${CONVERSATIONS_KEY}_${currentUserId}`, JSON.stringify(initialConvs));
      return initialConvs;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredConversations(currentUserId: string, convs: Conversation[]): void {
  try {
    window.localStorage.setItem(`${CONVERSATIONS_KEY}_${currentUserId}`, JSON.stringify(convs));
    window.dispatchEvent(new Event("taskflow_chat_sync"));
  } catch {
    // ignore
  }
}

export function getStoredMessages(conversationId: string): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(`${MESSAGES_KEY}_${conversationId}`);
    if (!raw) {
      const initialMsgs: ChatMessage[] = [
        {
          id: "msg-1",
          conversationId,
          senderId: "user-taylor",
          senderName: "Taylor Smith",
          text: "Let's review the milestone deliverables tomorrow.",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false,
        },
      ];
      window.localStorage.setItem(`${MESSAGES_KEY}_${conversationId}`, JSON.stringify(initialMsgs));
      return initialMsgs;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredMessages(conversationId: string, messages: ChatMessage[]): void {
  try {
    window.localStorage.setItem(`${MESSAGES_KEY}_${conversationId}`, JSON.stringify(messages));
    window.dispatchEvent(new Event("taskflow_chat_sync"));
  } catch {
    // ignore
  }
}
