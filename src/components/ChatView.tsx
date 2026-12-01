import React, { useEffect, useState } from "react";
import { MessageSquare, Plus, Search, Send, Share2, User } from "lucide-react";
import { ChatMessage, Conversation } from "../types/modules";
import { UserProfile } from "../types/connect";
import { Task } from "../types/task";
import {
  getStoredConversations,
  getStoredMessages,
  saveStoredConversations,
  saveStoredMessages,
} from "../utils/moduleStorage";
import { getStoredUsers } from "../utils/connectStorage";

interface ChatViewProps {
  currentUser: UserProfile;
  tasks: Task[];
}

export const ChatView: React.FC<ChatViewProps> = ({ currentUser, tasks }) => {
  const [conversations, setConversations] = useState<Conversation[]>(() => getStoredConversations(currentUser.id));
  const [activeConvId, setActiveConvId] = useState<string>(conversations[0]?.id || "");
  const [messages, setMessages] = useState<ChatMessage[]>(() => (activeConvId ? getStoredMessages(activeConvId) : []));
  const [inputMessage, setInputMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [selectedTaskIdForShare, setSelectedTaskIdForShare] = useState<string>("");

  const allUsers = getStoredUsers();

  useEffect(() => {
    const handleSync = () => {
      setConversations(getStoredConversations(currentUser.id));
      if (activeConvId) {
        setMessages(getStoredMessages(activeConvId));
      }
    };
    window.addEventListener("taskflow_chat_sync", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("taskflow_chat_sync", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [currentUser.id, activeConvId]);

  const handleSelectConv = (convId: string) => {
    setActiveConvId(convId);
    setMessages(getStoredMessages(convId));

    // Mark as read
    const updated = conversations.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c));
    saveStoredConversations(currentUser.id, updated);
    setConversations(updated);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed && !selectedTaskIdForShare) return;

    const taskRef = tasks.find((t) => t.id === selectedTaskIdForShare);

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: activeConvId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: trimmed || `Shared task: ${taskRef?.title}`,
      timestamp: new Date().toISOString(),
      taskReference: taskRef ? { id: taskRef.id, title: taskRef.title } : undefined,
      read: false,
    };

    const updatedMsgs = [...messages, newMsg];
    saveStoredMessages(activeConvId, updatedMsgs);
    setMessages(updatedMsgs);

    const updatedConvs = conversations.map((c) =>
      c.id === activeConvId
        ? {
            ...c,
            lastMessage: newMsg.text,
            lastMessageTime: newMsg.timestamp,
          }
        : c
    );
    saveStoredConversations(currentUser.id, updatedConvs);
    setConversations(updatedConvs);

    setInputMessage("");
    setSelectedTaskIdForShare("");
  };

  const handleStartConversation = (targetUser: UserProfile) => {
    const existing = conversations.find((c) => c.participantIds.includes(targetUser.id));
    if (existing) {
      setActiveConvId(existing.id);
      setMessages(getStoredMessages(existing.id));
      setShowNewChatModal(false);
      return;
    }

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      participantIds: [currentUser.id, targetUser.id],
      participantNames: [currentUser.name, targetUser.name],
      lastMessage: "Started conversation",
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
    };

    const updatedConvs = [newConv, ...conversations];
    saveStoredConversations(currentUser.id, updatedConvs);
    setConversations(updatedConvs);
    setActiveConvId(newConv.id);
    setMessages(getStoredMessages(newConv.id));
    setShowNewChatModal(false);
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const otherParticipantName = activeConv?.participantNames.find((n) => n !== currentUser.name) || "Collaborator";

  const filteredConversations = conversations.filter((c) =>
    c.participantNames.some((n) => n.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden h-[calc(100vh-12rem)]">
      {/* Left Panel: Conversation List */}
      <div className="border-r border-slate-200 bg-slate-50/70 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">Team Chat</h2>
          <button
            type="button"
            onClick={() => setShowNewChatModal(true)}
            aria-label="Start new conversation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            title="Start new conversation"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3 border-b border-slate-200">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No conversations found.</div>
          ) : (
            filteredConversations.map((conv) => {
              const name = conv.participantNames.find((n) => n !== currentUser.name) || "Chat";
              const isActive = conv.id === activeConvId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => handleSelectConv(conv.id)}
                  className={`flex w-full items-start gap-3 p-3.5 text-left transition-colors ${
                    isActive ? "bg-blue-50/80" : "hover:bg-slate-100/60"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 font-bold text-xs">
                    {name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-900 truncate">{name}</p>
                      {conv.unreadCount > 0 && (
                        <span className="rounded-full bg-blue-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">{conv.lastMessage || "No messages yet"}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Panel: Selected Conversation */}
      <div className="col-span-2 flex flex-col bg-white">
        {activeConv ? (
          <>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3.5 bg-slate-50/40">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-xs">
                  {otherParticipantName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{otherParticipantName}</h3>
                  <p className="text-[11px] text-emerald-600 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Online</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20">
              {messages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-md rounded-2xl px-4 py-3 text-sm shadow-xs ${
                      isMe ? "bg-blue-600 text-white rounded-br-xs" : "bg-white border border-slate-200 text-slate-900 rounded-bl-xs"
                    }`}>
                      {!isMe && <p className="text-[11px] font-semibold text-blue-600 mb-0.5">{msg.senderName}</p>}
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      {msg.taskReference && (
                        <div className={`mt-2 rounded-lg p-2.5 text-xs border ${
                          isMe ? "bg-blue-700/60 border-blue-500/40 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}>
                          <div className="flex items-center gap-1.5 font-medium">
                            <Share2 className="h-3.5 w-3.5" />
                            <span>Linked Task: {msg.taskReference.title}</span>
                          </div>
                        </div>
                      )}
                      <p className={`mt-1 text-[10px] text-right font-mono ${isMe ? "text-blue-100" : "text-slate-400"}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendMessage} className="border-t border-slate-200 p-4 bg-white space-y-3">
              {tasks.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Share task:</span>
                  <select
                    value={selectedTaskIdForShare}
                    onChange={(e) => setSelectedTaskIdForShare(e.target.value)}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700"
                  >
                    <option value="">Select a task reference...</option>
                    {tasks.map((t) => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="h-11 flex-1 rounded-lg border border-slate-300 px-4 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-12 text-center text-slate-500">
            <div>
              <MessageSquare className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm">Select a conversation or start a new chat.</p>
            </div>
          </div>
        )}
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="new-chat-modal-title">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setShowNewChatModal(false)} aria-hidden="true" />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="new-chat-modal-title" className="font-display text-lg font-semibold text-slate-900 mb-4">Start Conversation</h2>
            <div className="space-y-2">
              {allUsers.filter((u) => u.id !== currentUser.id).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleStartConversation(u)}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 text-left"
                >
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-white text-xs font-bold ${u.avatarColor}`}>
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
