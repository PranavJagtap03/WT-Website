import { StaffPermissions } from "./permissions";

export type UserRole = "staff" | "principal";
export type UserStatus = "approved" | "pending" | "rejected";
export type SchoolBranch = "Bharti Vidyapeeth" | "Ambegaon" | "All";

export interface AdminUser {
  id: string;
  name: string;
  fullName: string;
  email: string;
  phone: string;
  branch: SchoolBranch;
  role: UserRole;
  approved: boolean;
  rejected?: boolean;
  status: UserStatus;
  permissions: StaffPermissions;
  createdAt: string;
  emailVerified?: boolean;
}

export interface SignUpStaffInput {
  name?: string;
  fullName?: string;
  email: string;
  phone: string;
  branch: "Bharti Vidyapeeth" | "Ambegaon";
  password: string;
}

export interface AuthResponse {
  user?: AdminUser;
  error?: string;
  isPending?: boolean;
  emailVerificationSent?: boolean;
}

export const SESSION_INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000;
export const SESSION_EXPIRED_MESSAGE = "Your session expired due to inactivity. Please sign in again.";
export const INACTIVE_ACCOUNT_MESSAGE = "Your account is not active. Please contact the school.";

const LAST_ACTIVITY_KEY = "gc_auth_last_activity_v1";
const AUTH_ERROR_STORAGE_KEY = "gc_auth_error_msg_v1";

export function setLastAuthError(msg: string): void {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    sessionStorage.setItem(AUTH_ERROR_STORAGE_KEY, msg);
  } catch {}
}

export function getLastAuthError(): string | null {
  if (typeof window === "undefined" || !window.sessionStorage) return null;
  try {
    const msg = sessionStorage.getItem(AUTH_ERROR_STORAGE_KEY);
    if (msg) {
      sessionStorage.removeItem(AUTH_ERROR_STORAGE_KEY);
      return msg;
    }
  } catch {}
  return null;
}

export function touchSession(): void {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    sessionStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  } catch {}
}

export function isSessionTimedOut(): boolean {
  if (typeof window === "undefined" || !window.sessionStorage) return false;
  try {
    const raw = sessionStorage.getItem(LAST_ACTIVITY_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) > SESSION_INACTIVITY_TIMEOUT_MS;
  } catch {
    return false;
  }
}

export async function signIn(_emailInput: string, _passwordInput: string): Promise<AuthResponse> {
  return {
    error: "Backend authentication is not connected yet. Connect your backend in src/services/authService.ts.",
  };
}

export async function signUpStaff(_data: SignUpStaffInput): Promise<AuthResponse> {
  return {
    error: "Backend registration is not connected yet. Connect your backend in src/services/authService.ts.",
  };
}

export async function signOut(): Promise<void> {
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      sessionStorage.removeItem(LAST_ACTIVITY_KEY);
    } catch {}
  }
}

export async function getCurrentUser(): Promise<AdminUser | null> {
  return null;
}

export async function requestPasswordReset(
  _emailInput: string
): Promise<{ success: boolean; message: string }> {
  return {
    success: true,
    message: "If an account exists with this email address, a password reset link has been sent.",
  };
}

export async function listUsers(): Promise<AdminUser[]> {
  return [];
}

export async function approveUser(_userId: string, _permissions?: StaffPermissions): Promise<boolean> {
  return false;
}

export async function updateUserPermissions(
  _userId: string,
  _permissions: StaffPermissions
): Promise<boolean> {
  return false;
}

export async function setUserRole(
  _userId: string,
  _newRole: "principal" | "staff",
  _options?: { branch?: "Bharti Vidyapeeth" | "Ambegaon"; permissions?: StaffPermissions }
): Promise<{ success: boolean; error?: string }> {
  return {
    success: false,
    error: "Backend authentication is not connected yet. Connect your backend in src/services/authService.ts.",
  };
}

export async function rejectUser(_userId: string): Promise<boolean> {
  return false;
}

export async function restoreUser(_userId: string): Promise<boolean> {
  return false;
}
