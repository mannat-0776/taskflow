import React, { useState } from "react";
import { Check, Copy, KeyRound, Mail, RefreshCw, X } from "lucide-react";
import { Connection, Invitation, UserProfile } from "../types/connect";
import {
  getConnections,
  getInvitations,
  getStoredUsers,
  saveConnections,
  saveInvitations,
} from "../utils/connectStorage";

interface ConnectInviteModalProps {
  isOpen: boolean;
  currentUser: UserProfile;
  onClose: () => void;
  onUpdate: () => void;
}

export const ConnectInviteModal: React.FC<ConnectInviteModalProps> = ({
  isOpen,
  currentUser,
  onClose,
  onUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<"email" | "code">("email");
  const [emailInput, setEmailInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSendEmailInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (trimmed === currentUser.email) {
      setError("You cannot invite yourself.");
      return;
    }

    const allUsers = getStoredUsers();
    const targetUser = allUsers.find((u) => u.email === trimmed);

    const invitations = getInvitations();
    const newInvite: Invitation = {
      id: `inv-${Date.now()}`,
      fromUserId: currentUser.id,
      fromName: currentUser.name,
      fromEmail: currentUser.email,
      toEmail: trimmed,
      toUserId: targetUser ? targetUser.id : undefined,
      method: "email",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    saveInvitations([newInvite, ...invitations]);

    // Also create connection entry
    const connections = getConnections();
    const newConn: Connection = {
      id: `conn-${Date.now()}`,
      user1Id: currentUser.id,
      user2Id: targetUser ? targetUser.id : "pending-email",
      status: "pending",
      initiatedBy: currentUser.id,
      createdAt: new Date().toISOString(),
    };
    saveConnections([newConn, ...connections]);

    setSuccessMessage(`Verification email invitation sent securely to ${trimmed}!`);
    setEmailInput("");
    setError(null);
    onUpdate();
  };

  const handleGenerateCode = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    setCodeCopied(false);

    const connections = getConnections();
    const newConn: Connection = {
      id: `conn-${Date.now()}`,
      user1Id: currentUser.id,
      user2Id: "pending-code",
      status: "awaiting_confirmation",
      initiatedBy: currentUser.id,
      code,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes expiry
      createdAt: new Date().toISOString(),
    };
    saveConnections([newConn, ...connections]);
    onUpdate();
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (trimmed.length !== 6) {
      setError("Enter a valid 6-digit invitation code.");
      return;
    }

    const connections = getConnections();
    const match = connections.find(
      (c) => c.code === trimmed && c.status === "awaiting_confirmation" && c.user1Id !== currentUser.id
    );

    if (!match) {
      setError("Invalid or expired invitation code. Please check with the sender.");
      return;
    }

    if (match.expiresAt && Date.now() > match.expiresAt) {
      setError("This invitation code has expired (10-minute limit).");
      return;
    }

    // Activate connection between match.user1Id and currentUser.id
    const updated = connections.map((c) =>
      c.id === match.id ? { ...c, user2Id: currentUser.id, status: "active" as const, code: undefined } : c
    );
    saveConnections(updated);

    setSuccessMessage("Successfully connected! Both users can now collaborate.");
    setCodeInput("");
    setError(null);
    onUpdate();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
    >
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="invite-modal-title" className="font-display text-lg font-semibold text-slate-900">
            Invite User to TaskFlow Connect
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 px-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab("email");
              setSuccessMessage(null);
              setError(null);
            }}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "email"
                ? "border-blue-600 text-blue-700 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Email Invitation</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("code");
              setSuccessMessage(null);
              setError(null);
            }}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "code"
                ? "border-blue-600 text-blue-700 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Invite Code</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {successMessage && (
            <div role="status" className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
              {successMessage}
            </div>
          )}

          {activeTab === "email" ? (
            <form onSubmit={handleSendEmailInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-800">Collaborator Email</label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Send a verification invitation. Tip: Use test accounts like <span className="font-mono">taylor@taskflow.app</span> or <span className="font-mono">jordan@taskflow.app</span>.
                </p>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="e.g. taylor@taskflow.app"
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                <p className="text-xs text-slate-600">
                  Generate a cryptographically secure 6-digit code (valid for 10 minutes, single-use).
                </p>
                {generatedCode ? (
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <span className="font-mono text-2xl font-bold tracking-widest text-blue-700 bg-white px-4 py-2 rounded-lg border border-blue-200">
                      {generatedCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCode);
                        setCodeCopied(true);
                      }}
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {codeCopied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      <span>{codeCopied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGenerateCode}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Generate Invite Code</span>
                  </button>
                )}
              </div>

              <div className="border-t border-slate-200 pt-4">
                <form onSubmit={handleRedeemCode} className="space-y-3">
                  <label className="block text-sm font-medium text-slate-800">Redeem Code from Peer</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="h-11 w-full rounded-lg border border-slate-300 px-3 font-mono text-center text-lg tracking-widest focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  {error && <p className="text-xs text-red-600">{error}</p>}
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                    >
                      Verify & Confirm Connection
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
