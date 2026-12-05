export type StaffPermissionKey =
  | "applications"
  | "enquiries"
  | "notices"
  | "videos"
  | "feedback";

export type DashboardSectionKey = StaffPermissionKey | "users";

export type StaffPermissions = Record<StaffPermissionKey, boolean>;

export interface StaffPermissionMeta {
  key: StaffPermissionKey;
  label: string;
  description: string;
  scopeLabel: string;
}

export const STAFF_PERMISSION_KEYS: readonly StaffPermissionKey[] = [
  "applications",
  "enquiries",
  "notices",
  "videos",
  "feedback",
];

export const STAFF_PERMISSIONS_META: readonly StaffPermissionMeta[] = [
  {
    key: "applications",
    label: "Applications",
    description: "Review, track status, follow up, and print admission applications",
    scopeLabel: "Assigned branch only",
  },
  {
    key: "enquiries",
    label: "Enquiries",
    description: "Manage incoming admission enquiries and scheduled visits",
    scopeLabel: "Assigned branch only",
  },
  {
    key: "notices",
    label: "Notices",
    description: "Create, edit, pin, and delete school announcements",
    scopeLabel: "School-wide",
  },
  {
    key: "videos",
    label: "Videos",
    description: "Upload and manage gallery videos",
    scopeLabel: "School-wide",
  },
  {
    key: "feedback",
    label: "Feedback",
    description: "Add, edit, publish, and curate parent testimonials",
    scopeLabel: "School-wide",
  },
];

export const ALL_PRINCIPAL_PERMISSIONS: Readonly<StaffPermissions> = {
  applications: true,
  enquiries: true,
  notices: true,
  videos: true,
  feedback: true,
};

export const DEFAULT_STAFF_PERMISSIONS: Readonly<StaffPermissions> = {
  applications: true,
  enquiries: true,
  notices: false,
  videos: false,
  feedback: false,
};

export const EMPTY_PERMISSIONS: Readonly<StaffPermissions> = {
  applications: false,
  enquiries: false,
  notices: false,
  videos: false,
  feedback: false,
};

export function normalizePermissions(raw: unknown, role?: string): StaffPermissions {
  if (role === "principal") {
    return { ...ALL_PRINCIPAL_PERMISSIONS };
  }
  if (role !== "staff") {
    return { ...EMPTY_PERMISSIONS };
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_STAFF_PERMISSIONS };
  }

  const record = raw as Record<string, unknown>;
  return {
    applications: record.applications === true,
    enquiries: record.enquiries === true,
    notices: record.notices === true,
    videos: record.videos === true,
    feedback: record.feedback === true,
  };
}

export interface PermissionSubject {
  role?: string;
  approved?: boolean;
  rejected?: boolean;
  permissions?: StaffPermissions;
}

export function hasSectionPermission(
  user: PermissionSubject | null | undefined,
  section: DashboardSectionKey
): boolean {
  if (!user || !user.approved || user.rejected) {
    return false;
  }
  if (user.role === "principal") {
    return true;
  }
  if (user.role !== "staff" || section === "users") {
    return false;
  }
  const perms = normalizePermissions(user.permissions, "staff");
  return perms[section] === true;
}

export function getEnabledPermissionLabels(permissions?: Partial<StaffPermissions>): string[] {
  if (!permissions) return [];
  return STAFF_PERMISSIONS_META.filter((meta) => permissions[meta.key] === true).map(
    (meta) => meta.label
  );
}
