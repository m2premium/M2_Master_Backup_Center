// src/components/social/M2SocialUserProfileModal.tsx
// M2 User Profile Management (Specification 29)
// Profile inspection, security status, active session controls, and account lifecycle.

import React, { useState } from 'react';
import {
  User,
  Mail,
  Calendar,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Key,
  Laptop,
  Smartphone,
  LogOut,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Layers,
  Lock,
} from 'lucide-react';
import { m2SocialAuthService } from '../../services/m2SocialAuthService';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { M2UserProfile } from '../../types/m2SocialMediaTypes';

interface M2SocialUserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignOut: () => void;
  onOpenAuthModal?: () => void;
}

export const M2SocialUserProfileModal: React.FC<M2SocialUserProfileModalProps> = ({
  isOpen,
  onClose,
  onSignOut,
  onOpenAuthModal,
}) => {
  const currentUser: M2UserProfile | null = m2SocialAuthService.getCurrentUser();
  const vaultConfig = m2SocialMediaService.getVaultConfig();
  const accounts = m2SocialMediaService.getAccounts();

  // Sub-views
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'EDIT_PROFILE' | 'CHANGE_PASSWORD' | 'CHANGE_EMAIL' | 'DELETE_ACCOUNT'>('OVERVIEW');

  // Edit Profile form
  const [editFullName, setEditFullName] = useState(currentUser?.fullName || '');
  const [editProfileImage, setEditProfileImage] = useState(currentUser?.profileImage || '');

  // Change Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Change Email form
  const [newEmail, setNewEmail] = useState('');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');

  // Delete Account form
  const [deleteCurrentPassword, setDeleteCurrentPassword] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen || !currentUser) return null;

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      m2SocialAuthService.updateProfile({
        fullName: editFullName,
        profileImage: editProfileImage || undefined,
      });
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => {
        setIsLoading(false);
        setActiveTab('OVERVIEW');
      }, 500);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Failed to update profile.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await m2SocialAuthService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword: confirmNewPassword,
      });
      setSuccessMessage('Password changed successfully! Vault key updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setTimeout(() => {
        setIsLoading(false);
        setActiveTab('OVERVIEW');
      }, 600);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Failed to change password.');
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await m2SocialAuthService.changeEmail({
        newEmail,
        currentPassword: emailCurrentPassword,
      });
      setSuccessMessage('Email updated! Please verify your new email address.');
      setNewEmail('');
      setEmailCurrentPassword('');
      setTimeout(() => {
        setIsLoading(false);
        setActiveTab('OVERVIEW');
      }, 600);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Failed to change email.');
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await m2SocialAuthService.deleteAccount(deleteCurrentPassword);
      setIsLoading(false);
      onSignOut();
      onClose();
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Failed to delete account.');
    }
  };

  const handleSignOutAllDevices = () => {
    if (confirm('Are you sure you want to sign out from all devices? This will invalidate all active sessions.')) {
      m2SocialAuthService.signOutAllDevices();
      onSignOut();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden flex flex-col max-h-[92vh]">
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white overflow-hidden shadow-lg shadow-purple-600/25 shrink-0">
              {currentUser.profileImage ? (
                <img
                  src={currentUser.profileImage}
                  alt={currentUser.fullName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="w-6 h-6" />
              )}
            </div>
            <div>
              <h3 className="text-base font-black text-white">{currentUser.fullName}</h3>
              <p className="text-xs text-purple-300 font-mono truncate">{currentUser.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer text-xs"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-4 pb-2 border-b border-slate-800/80 overflow-x-auto no-scrollbar text-xs shrink-0">
          {[
            { id: 'OVERVIEW', label: 'Overview' },
            { id: 'EDIT_PROFILE', label: 'Edit Profile' },
            { id: 'CHANGE_PASSWORD', label: 'Password' },
            { id: 'CHANGE_EMAIL', label: 'Email' },
            { id: 'DELETE_ACCOUNT', label: 'Danger Zone' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="mt-3 p-3 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2 shrink-0 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 shrink-0 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Scrollable Tab Content */}
        <div className="mt-4 overflow-y-auto pr-1 flex-1 no-scrollbar space-y-4 text-xs">
          {/* ========================================================= */}
          {/* TAB 1: OVERVIEW (Specification 29) */}
          {/* ========================================================= */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-4">
              {/* Security & Vault Status Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Security Status</div>
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Hardened (PBKDF2)</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Email: {currentUser.emailVerified ? 'Verified ✓' : 'Unverified ⚠'}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Vault Status</div>
                  <div className="flex items-center gap-1.5 text-purple-300 font-bold">
                    <Key className="w-4 h-4" />
                    <span>{vaultConfig.isLocked ? 'Locked (PIN Protected)' : 'Unlocked Active'}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {accounts.length} Private Stored Accounts
                  </div>
                </div>
              </div>

              {/* Account Metadata */}
              <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2 text-slate-300">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Account Created</span>
                  </span>
                  <span className="font-mono text-white">{new Date(currentUser.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Last Login</span>
                  </span>
                  <span className="font-mono text-white">{new Date(currentUser.lastLoginAt).toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Vault Ownership</span>
                  </span>
                  <span className="font-mono text-purple-300 font-bold">{currentUser.fullName}'s Isolated Vault</span>
                </div>
              </div>

              {/* Active Sessions (Specification 29) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Active Device Sessions</span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {currentUser.activeSessions.length} Registered
                  </span>
                </div>

                <div className="space-y-1.5">
                  {currentUser.activeSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/50 flex items-center justify-between text-[11px]"
                    >
                      <div className="flex items-center gap-2.5">
                        <Laptop className="w-4 h-4 text-purple-400 shrink-0" />
                        <div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <span>{sess.deviceName}</span>
                            {sess.isCurrent && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                                THIS DEVICE
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {sess.browser} • {sess.os} • {sess.ipAddress}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(sess.lastActiveAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    m2SocialAuthService.signOut();
                    onSignOut();
                    onClose();
                  }}
                  className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOutAllDevices}
                  className="py-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Sign Out All Devices</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: EDIT PROFILE */}
          {/* ========================================================= */}
          {activeTab === 'EDIT_PROFILE' && (
            <form onSubmit={handleUpdateProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Profile Image URL</label>
                <input
                  type="url"
                  value={editProfileImage}
                  onChange={(e) => setEditProfileImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('OVERVIEW')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 3: CHANGE PASSWORD */}
          {/* ========================================================= */}
          {activeTab === 'CHANGE_PASSWORD' && (
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, Aa1!"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('OVERVIEW')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 4: CHANGE EMAIL */}
          {/* ========================================================= */}
          {activeTab === 'CHANGE_EMAIL' && (
            <form onSubmit={handleChangeEmail} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="new.email@domain.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm With Current Password</label>
                <input
                  type="password"
                  required
                  value={emailCurrentPassword}
                  onChange={(e) => setEmailCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('OVERVIEW')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Update Email</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 5: DELETE ACCOUNT (Danger Zone) */}
          {/* ========================================================= */}
          {activeTab === 'DELETE_ACCOUNT' && (
            <form onSubmit={handleDeleteAccount} className="space-y-3.5 p-3 rounded-2xl bg-rose-950/20 border border-rose-900/50">
              <div className="text-rose-400 font-bold text-xs flex items-center gap-1.5">
                <Trash2 className="w-4 h-4" />
                <span>Permanently Delete M2 Account</span>
              </div>
              <p className="text-[11px] text-slate-400">
                This action is irreversible. All stored account credentials, encryption keys, and browser sessions in your private M2 Vault will be permanently purged.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Confirm Password to Authorize Deletion
                </label>
                <input
                  type="password"
                  required
                  value={deleteCurrentPassword}
                  onChange={(e) => setDeleteCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-rose-800 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('OVERVIEW')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Permanently Delete Account</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
