import React, { useState } from "react";
import { LogIn, UserPlus, X } from "lucide-react";
import { UserProfile } from "../types/connect";
import { getCurrentUser, getStoredUsers, registerUser, setCurrentUser } from "../utils/connectStorage";

interface ConnectAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserChanged: (user: UserProfile) => void;
}

export const ConnectAuthModal: React.FC<ConnectAuthModalProps> = ({
  isOpen,
  onClose,
  onUserChanged,
}) => {
  const [currentUser, setLocalCurrentUser] = useState<UserProfile>(getCurrentUser());
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const users = getStoredUsers();

  const handleSelectUser = (user: UserProfile) => {
    setCurrentUser(user.id);
    setLocalCurrentUser(user);
    onUserChanged(user);
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    const newUser = registerUser(name, email);
    setLocalCurrentUser(newUser);
    onUserChanged(newUser);
    setIsRegistering(false);
    setName("");
    setEmail("");
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 id="auth-modal-title" className="font-display text-lg font-semibold text-slate-900">
            TaskFlow Connect Account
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

        <div className="py-4 space-y-4">
          <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-900">
            <span className="font-semibold">Current signed-in user:</span> {currentUser.name} ({currentUser.email})
          </div>

          {!isRegistering ? (
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-700">Switch test account or sign in:</p>
              <div className="space-y-2">
                {users.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectUser(u)}
                      className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${
                        isCurrent
                          ? "border-blue-600 bg-blue-50/50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-white text-xs font-bold ${u.avatarColor}`}
                        >
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="text-xs font-semibold text-blue-600">Active</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <UserPlus className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Register a new account</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <p className="text-xs text-slate-600">Create a new TaskFlow Connect profile:</p>
              <div>
                <label className="block text-xs font-medium text-slate-700">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sam Taylor"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. sam@taskflow.app"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Create & Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
