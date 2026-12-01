export interface UserProfileDetails {
  id: string;
  fullName: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  bio: string;
  phoneNumber: string;
  createdAt: string;
}

export interface TaskFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  dataUrl?: string; // base64 or object URL for preview/download
  taskId?: string;
  taskTitle?: string;
  contentSnippet?: string; // For CSV/TXT tabular preview
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  taskReference?: {
    id: string;
    title: string;
  };
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: string[];
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
}
