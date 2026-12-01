import React, { useState } from "react";
import { Check, Mail, Phone, ShieldCheck, User, X } from "lucide-react";
import { UserProfileDetails } from "../types/modules";
import { getStoredProfile, saveStoredProfile } from "../utils/moduleStorage";
import { UserProfile } from "../types/connect";

interface ProfileViewProps {
  currentUser: UserProfile;
  onProfileUpdated: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ currentUser, onProfileUpdated }) => {
  const [profile, setProfile] = useState<UserProfileDetails>(() => getStoredProfile(currentUser.id));
  const [fullName, setFullName] = useState(profile.fullName);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(profile.email);
  const [bio, setBio] = useState(profile.bio);
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setErrorMessage("Full name and email are required.");
      return;
    }
    if (!email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    const updated: UserProfileDetails = {
      ...profile,
      fullName: fullName.trim(),
      displayName: displayName.trim() || fullName.trim(),
      email: email.trim().toLowerCase(),
      bio: bio.trim(),
      phoneNumber: phoneNumber.trim(),
    };

    saveStoredProfile(updated);
    setProfile(updated);
    setSuccessMessage("Profile settings updated successfully.");
    setErrorMessage(null);
    onProfileUpdated();

    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleCancel = () => {
    setFullName(profile.fullName);
    setDisplayName(profile.displayName);
    setEmail(profile.email);
    setBio(profile.bio);
    setPhoneNumber(profile.phoneNumber);
    setErrorMessage(null);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMessage("Profile image must be under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const updated = { ...profile, avatarUrl: dataUrl };
        saveStoredProfile(updated);
        setProfile(updated);
        setSuccessMessage("Profile picture updated.");
        onProfileUpdated();
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-slate-900">Profile & Account Settings</h2>
        <p className="text-xs text-slate-500">Manage your personal information, profile picture, and preferences.</p>
      </div>

      {successMessage && (
        <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 flex items-center gap-2">
          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-xs text-red-900 flex items-center gap-2">
          <X className="h-4 w-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        {/* Avatar Section */}
        <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
          <div className="relative">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt="Avatar" className="h-20 w-20 rounded-full object-cover border border-slate-200" />
            ) : (
              <div className={`flex h-20 w-20 items-center justify-center rounded-full text-white font-bold text-2xl ${currentUser.avatarColor}`}>
                {profile.fullName.charAt(0)}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-800">Profile Picture</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <span>Upload new image</span>
                <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleAvatarUpload} className="hidden" />
              </label>
              <p className="text-[11px] text-slate-500">JPG, PNG up to 2MB.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-800">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-800">Email Address *</label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Verified primary account email.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800">Phone Number</label>
            <div className="relative mt-1">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a short professional bio..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div className="rounded-lg bg-slate-50 p-4 border border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Account created on {new Date(profile.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
          </div>
          <span className="font-mono">ID: {profile.id}</span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
