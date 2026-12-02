"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { fetchSystemMode, getApiBaseUrl, resetDatabase } from "@/lib/api";
import { SystemMode } from "@/mock/types";
import {
  ShieldCheck,
  Cpu,
  Server,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Lock,
  Sparkles,
  Check,
  FolderGit2,
  User,
} from "lucide-react";
import { GitHubBrandIcon } from "@/components/AuthIcons";
import {
  DEFAULT_ONBOARDING_STATE,
  DEVELOPER_ROLE_OPTIONS,
  DeveloperProfile,
  DeveloperProfileErrors,
  getOnboardingState,
  getStoredUser,
  INTENDED_USE_OPTIONS,
  OnboardingState,
  resetOnboarding,
  saveOnboardingState,
  StoredUser,
  validateDeveloperProfile,
} from "@/lib/auth";

export default function DashboardSettingsPage() {
  const [systemMode, setSystemMode] = useState<SystemMode | null>(null);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [resetResult, setResetResult] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState<boolean>(false);
  const [storedUser, setStoredUserState] = useState<StoredUser | null>(null);
  const [onboardingState, setOnboardingState] = useState<OnboardingState>(DEFAULT_ONBOARDING_STATE);
  const [profileDraft, setProfileDraft] = useState<DeveloperProfile>(
    DEFAULT_ONBOARDING_STATE.developerProfile
  );
  const [profileErrors, setProfileErrors] = useState<DeveloperProfileErrors>({});
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [profileSaveError, setProfileSaveError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    queueMicrotask(() => {
      if (isMounted) {
        const user = getStoredUser();
        const hydrated = getOnboardingState();
        setStoredUserState(user);
        setOnboardingState(hydrated);
        setProfileDraft(hydrated.developerProfile);
      }
    });

    fetchSystemMode()
      .then((mode) => {
        if (isMounted) {
          setSystemMode(mode);
          setBackendStatus("online");
        }
      })
      .catch(() => {
        if (isMounted) {
          setBackendStatus("offline");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleConnectGitHub = () => {
    const updated = saveOnboardingState({
      githubConnected: false,
      githubConnectionStatus: "pending",
      githubSkipped: false,
    });
    setOnboardingState(updated);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSavedMsg(null);
    setProfileSaveError(null);

    if (!storedUser) {
      setProfileSaveError("Sign in first to save developer profile preferences.");
      return;
    }

    const errors = validateDeveloperProfile(profileDraft);
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const updated = saveOnboardingState({
        developerProfile: profileDraft,
      });
      setOnboardingState(updated);
      setProfileSavedMsg("Developer profile preferences saved.");
    } catch (err: unknown) {
      setProfileSaveError(
        err instanceof Error ? err.message : "Failed to save profile preferences."
      );
    }
  };

  const handleResetDatabase = async () => {
    setIsResetting(true);
    setResetResult(null);
    setResetError(null);
    setShowConfirmReset(false);

    try {
      const res = await resetDatabase();
      resetOnboarding();
      setResetResult(
        `${res.message} (Removed ${res.deleted_issues} issues, ${res.deleted_repositories} repositories). Workspace reset.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reset database.";
      setResetError(msg);
    } finally {
      setIsResetting(false);
    }
  };

  const isLiveProviderActive = Boolean(systemMode?.mode === "live" && systemMode?.liveAvailable);

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#171916]">
      {/* Page Header */}
      <div className="border-b border-[#DADDD3] pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#171916]">
          Workspace Settings
        </h1>
        <p className="mt-1 text-xs text-[#777D71]">
          Account preferences, GitHub connection, repository management, and security guarantees.
        </p>
      </div>

      {/* 0. Account, GitHub Connection & Repositories */}
      <div className="rounded-xs border border-[#DADDD3] bg-[#FFFFFF] p-5 space-y-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#171916]">
          <User className="h-4 w-4 text-[#171916]" />
          <span>Account &amp; GitHub Integration</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3.5 space-y-1">
            <span className="text-[11px] text-[#777D71]">Signed-in Account</span>
            <div className="text-[#171916] font-semibold">
              {storedUser ? `${storedUser.name} (${storedUser.provider || "email"})` : "No local session"}
            </div>
            {onboardingState.developerProfile.role && (
              <div className="text-[11px] text-[#777D71]">
                {onboardingState.developerProfile.role}
                {onboardingState.developerProfile.usageType
                  ? ` • ${onboardingState.developerProfile.usageType}`
                  : ""}
              </div>
            )}
          </div>

          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3.5 space-y-1">
            <span className="text-[11px] text-[#777D71]">GitHub Repository Access</span>
            <div className="flex items-center gap-2">
              {onboardingState.githubConnected ? (
                <span className="text-[#35A56A] font-semibold">Connected</span>
              ) : onboardingState.githubConnectionStatus === "pending" ? (
                <span className="text-[#9E6A1B] font-semibold">
                  Pending backend OAuth setup
                </span>
              ) : (
                <span className="text-[#777D71] font-semibold">Not connected</span>
              )}
            </div>
          </div>
        </div>

        {onboardingState.githubConnectionStatus === "pending" &&
          !onboardingState.githubConnected && (
            <div className="rounded-xs border border-[#D99A37]/40 bg-[#D99A37]/10 p-3 text-xs text-[#9E6A1B]">
              GitHub OAuth endpoints are not yet configured in the backend. Public
              repositories can still be imported directly from the Repositories page.
            </div>
          )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleConnectGitHub}
            className="inline-flex items-center gap-2 rounded-xs border border-[#DADDD3] bg-[#E8EAE3] px-3.5 py-2 text-xs font-semibold text-[#171916] hover:bg-[#DADDD3] transition-colors cursor-pointer"
          >
            <GitHubBrandIcon className="h-4 w-4" />
            <span>
              {onboardingState.githubConnected
                ? "Reconnect GitHub"
                : onboardingState.githubConnectionStatus === "pending"
                ? "Check GitHub Connection"
                : "Connect GitHub"}
            </span>
          </button>

          <Link
            href="/dashboard/repositories"
            className="inline-flex items-center gap-2 rounded-xs bg-[#171916] px-3.5 py-2 text-xs font-semibold text-[#F5F5F0] hover:bg-[#292D27] transition-colors"
          >
            <FolderGit2 className="h-4 w-4" />
            <span>Manage Repositories</span>
          </Link>
        </div>

        {/* Editable Developer Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="border-t border-[#DADDD3] pt-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#171916]">
                Developer Profile
              </h2>
              <p className="text-[11px] text-[#777D71]">
                Saved locally for your signed-in account without changing onboarding or GitHub status.
              </p>
            </div>
          </div>

          {!storedUser && (
            <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3 text-xs text-[#777D71]">
              Sign in to edit and save developer profile preferences.
            </div>
          )}

          {profileSavedMsg && (
            <div className="rounded-xs border border-[#35A56A]/40 bg-[#35A56A]/10 p-3 text-xs text-[#227247] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{profileSavedMsg}</span>
            </div>
          )}

          {profileSaveError && (
            <div className="rounded-xs border border-[#D65B56]/40 bg-[#D65B56]/10 p-3 text-xs text-[#B33833] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{profileSaveError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* Role */}
            <div className="space-y-1.5">
              <label
                htmlFor="settings-developer-role"
                className="block font-mono text-[11px] text-[#777D71]"
              >
                Developer role <span className="text-[#D65B56]">*</span>
              </label>
              <select
                id="settings-developer-role"
                disabled={!storedUser}
                value={profileDraft.role}
                onChange={(e) => {
                  setProfileErrors((prev) => ({ ...prev, role: undefined }));
                  setProfileSavedMsg(null);
                  setProfileDraft((prev) => ({ ...prev, role: e.target.value }));
                }}
                aria-invalid={Boolean(profileErrors.role)}
                className="w-full rounded-xs border border-[#DADDD3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#171916] focus:border-[#171916] focus:outline-none disabled:opacity-60"
              >
                <option value="">Select role...</option>
                {DEVELOPER_ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              {profileErrors.role && (
                <p className="text-[11px] text-[#B33833]">{profileErrors.role}</p>
              )}
            </div>

            {/* Usage Type */}
            <div className="space-y-1.5">
              <label
                htmlFor="settings-usage-type"
                className="block font-mono text-[11px] text-[#777D71]"
              >
                Usage type <span className="text-[#D65B56]">*</span>
              </label>
              <select
                id="settings-usage-type"
                disabled={!storedUser}
                value={profileDraft.usageType}
                onChange={(e) => {
                  setProfileErrors((prev) => ({ ...prev, usageType: undefined }));
                  setProfileSavedMsg(null);
                  setProfileDraft((prev) => ({
                    ...prev,
                    usageType: e.target.value as DeveloperProfile["usageType"],
                  }));
                }}
                aria-invalid={Boolean(profileErrors.usageType)}
                className="w-full rounded-xs border border-[#DADDD3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#171916] focus:border-[#171916] focus:outline-none disabled:opacity-60"
              >
                <option value="">Select usage...</option>
                <option value="individual">Individual</option>
                <option value="team">Team</option>
              </select>
              {profileErrors.usageType && (
                <p className="text-[11px] text-[#B33833]">
                  {profileErrors.usageType}
                </p>
              )}
            </div>

            {/* Intended Use */}
            <div className="space-y-1.5">
              <label
                htmlFor="settings-intended-use"
                className="block font-mono text-[11px] text-[#777D71]"
              >
                Primary goal <span className="text-[#D65B56]">*</span>
              </label>
              <select
                id="settings-intended-use"
                disabled={!storedUser}
                value={profileDraft.intendedUse}
                onChange={(e) => {
                  setProfileErrors((prev) => ({ ...prev, intendedUse: undefined }));
                  setProfileSavedMsg(null);
                  setProfileDraft((prev) => ({
                    ...prev,
                    intendedUse: e.target.value,
                  }));
                }}
                aria-invalid={Boolean(profileErrors.intendedUse)}
                className="w-full rounded-xs border border-[#DADDD3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#171916] focus:border-[#171916] focus:outline-none disabled:opacity-60"
              >
                <option value="">Select goal...</option>
                {INTENDED_USE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {profileErrors.intendedUse && (
                <p className="text-[11px] text-[#B33833]">
                  {profileErrors.intendedUse}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!storedUser}
              className="rounded-xs bg-[#C6F36B] px-4 py-2 text-xs font-bold text-[#171916] border border-[#AEE64E] hover:bg-[#B5E856] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* 1. System Status & Capabilities */}
      <div className="rounded-xs border border-[#DADDD3] bg-[#FFFFFF] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#171916]">
          <Server className="h-4 w-4 text-[#171916]" />
          <span>System Status</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          {/* Backend Connection */}
          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3 space-y-1">
            <span className="text-[11px] text-[#777D71]">Backend Connection</span>
            <div className="flex items-center gap-2 pt-0.5">
              {backendStatus === "online" && (
                <span className="flex items-center gap-1.5 text-[#35A56A] font-semibold">
                  <span className="h-2 w-2 rounded-full bg-[#35A56A]" />
                  <span>Online ({getApiBaseUrl()})</span>
                </span>
              )}
              {backendStatus === "offline" && (
                <span className="flex items-center gap-1.5 text-[#D65B56] font-semibold">
                  <span className="h-2 w-2 rounded-full bg-[#D65B56]" />
                  <span>Offline — Check backend API</span>
                </span>
              )}
              {backendStatus === "checking" && (
                <span className="text-[#777D71]">Probing backend...</span>
              )}
            </div>
          </div>

          {/* AI Provider */}
          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3 space-y-1">
            <span className="text-[11px] text-[#777D71]">Active Provider</span>
            <div className="flex items-center gap-2 pt-0.5">
              {isLiveProviderActive ? (
                <span className="flex items-center gap-1.5 text-[#171916] font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-[#C6F36B]" />
                  <span>Gemini 1.5 Pro (Live Configured)</span>
                </span>
              ) : (
                <span className="text-[#777D71]">
                  Local Heuristic / Mock Pipeline
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Security & Containment Model */}
      <div className="rounded-xs border border-[#DADDD3] bg-[#FFFFFF] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#171916]">
          <ShieldCheck className="h-4 w-4 text-[#35A56A]" />
          <span>Security & Containment Guarantees</span>
        </div>

        <p className="text-xs text-[#777D71] leading-relaxed">
          BugBunny enforces a strict read-only repository sandboxing architecture. AI agents cannot push to GitHub, write commits, or modify external services without explicit developer authorization.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[#171916] font-semibold">
              <Lock className="h-3 w-3 text-[#35A56A]" />
              <span>Read-Only Sandbox</span>
            </div>
            <p className="text-[11px] text-[#777D71]">
              Zero write credentials stored. Repositories are analyzed without mutating source branches.
            </p>
          </div>

          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[#171916] font-semibold">
              <Check className="h-3 w-3 text-[#35A56A]" />
              <span>Human Approval Gate</span>
            </div>
            <p className="text-[11px] text-[#777D71]">
              Every synthesized git patch requires explicit human review and authorization.
            </p>
          </div>

          <div className="rounded-xs border border-[#DADDD3] bg-[#E8EAE3] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[#171916] font-semibold">
              <Cpu className="h-3 w-3 text-[#35A56A]" />
              <span>6-Agent Isolation</span>
            </div>
            <p className="text-[11px] text-[#777D71]">
              Each agent operates within bounded input-output schemas and deterministic roles.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Database Administration / Danger Zone */}
      <div className="rounded-xs border border-[#D65B56]/40 bg-[#FFFFFF] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#B33833]">
          <Trash2 className="h-4 w-4 text-[#D65B56]" />
          <span>Database Administration & Reset</span>
        </div>

        <p className="text-xs text-[#777D71] leading-relaxed">
          Reset all PostgreSQL records, purge imported public repositories, clear tracked issues, and reset the workspace back to a clean onboarding state.
        </p>

        {resetResult && (
          <div className="rounded-xs border border-[#35A56A]/40 bg-[#35A56A]/10 p-3 text-xs text-[#35A56A] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{resetResult}</span>
          </div>
        )}

        {resetError && (
          <div className="rounded-xs border border-[#D65B56]/40 bg-[#D65B56]/10 p-3 text-xs text-[#B33833] flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{resetError}</span>
          </div>
        )}

        {!showConfirmReset ? (
          <button
            onClick={() => setShowConfirmReset(true)}
            className="flex items-center gap-2 rounded-xs border border-[#D65B56]/50 bg-[#D65B56]/10 px-3.5 py-2 text-xs font-semibold text-[#B33833] hover:bg-[#D65B56]/20 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Reset Workspace Database</span>
          </button>
        ) : (
          <div className="rounded-xs border border-[#D65B56] bg-[#D65B56]/10 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-[#D65B56] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#B33833]">
                  Are you absolutely sure?
                </div>
                <div className="text-xs text-[#777D71]">
                  This will purge all imported issues, repositories, and investigation artifacts from PostgreSQL.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleResetDatabase}
                disabled={isResetting}
                className="flex items-center gap-1.5 rounded-xs bg-[#D65B56] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B33833] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isResetting ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>{isResetting ? "Resetting..." : "Confirm Purge & Reset"}</span>
              </button>

              <button
                onClick={() => setShowConfirmReset(false)}
                className="rounded-xs border border-[#DADDD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#171916] hover:bg-[#E8EAE3] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

