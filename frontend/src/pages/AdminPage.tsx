import { useEffect, useState } from "react";
import {
  FileText,
  Users,
  Download,
  LogOut,
  Phone,
  Mail,
  MessageSquare,
  Printer,
  Eye,
  Check,
  X,
  Search,
  MapPin,
  Calendar,
  AlertCircle,
  Home,
  CheckCircle,
  Clock,
  Bell,
  Trash2,
  Plus,
  Pin,
  Edit2,
  Film,
  Heart,
  ArrowLeft,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Lock,
} from "lucide-react";
import { content as c, POLICY_LAST_UPDATED } from "../content";
import { WhatsAppIcon, formatTelLink, formatApplicantWhatsAppLink } from "../components/BrandIcons";
import { AdminVideosManager } from "../components/admin/AdminVideosManager";
import { AdminFeedbackManager } from "../components/admin/AdminFeedbackManager";
import { NoticeItem, NoticeCategory, NoticeAudience, NoticeBranch, getAllNotices, addNotice, updateNotice, deleteNotice, togglePinNotice, subscribeToNotices } from "../services/noticesService";
import { getCategoryBadgeClass, formatDateString } from "../components/NoticeBoard";
import {
  SubmissionData,
  SubmissionStatus,
  deleteSubmission,
  listSubmissions,
  updateSubmission,
} from "../services/submissionsService";
import {
  AdminUser,
  SESSION_EXPIRED_MESSAGE,
  approveUser,
  getCurrentUser,
  getLastAuthError,
  listUsers,
  rejectUser,
  restoreUser,
  setUserRole,
  signOut,
  touchSession,
  updateUserPermissions,
} from "../services/authService";
import {
  ALL_PRINCIPAL_PERMISSIONS,
  DEFAULT_STAFF_PERMISSIONS,
  EMPTY_PERMISSIONS,
  STAFF_PERMISSIONS_META,
  StaffPermissionKey,
  StaffPermissions,
  getEnabledPermissionLabels,
  hasSectionPermission,
  normalizePermissions,
} from "../services/permissions";
import { usePageMeta, PAGE_META } from "../lib/usePageMeta";

export function AdminPage() {
  usePageMeta(PAGE_META.admin);

  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Active navigation view: "home" | "applications" | "enquiries" | "users"
  const [activeNav, setActiveNav] = useState<"home" | "applications" | "enquiries" | "users" | "notices" | "videos" | "feedback">("home");
  const [allNotices, setAllNotices] = useState<NoticeItem[]>([]);
  const [noticeSearch, setNoticeSearch] = useState("");
  const [noticeCategoryFilter, setNoticeCategoryFilter] = useState("All");
  const [noticeAudienceFilter, setNoticeAudienceFilter] = useState("All");
  const [noticeBranchFilter, setNoticeBranchFilter] = useState("All branches");
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [noticeFormTitle, setNoticeFormTitle] = useState("");
  const [noticeFormCategory, setNoticeFormCategory] = useState<NoticeCategory>("Admission");
  const [noticeFormAudience, setNoticeFormAudience] = useState<NoticeAudience>("public");
  const [noticeFormBranch, setNoticeFormBranch] = useState<NoticeBranch>("All branches");
  const [noticeFormPublishDate, setNoticeFormPublishDate] = useState(new Date().toISOString().split("T")[0]);
  const [noticeFormExpiryDate, setNoticeFormExpiryDate] = useState("");
  const [noticeFormPinned, setNoticeFormPinned] = useState(false);
  const [noticeFormContent, setNoticeFormContent] = useState("");
  const [noticeActionMessage, setNoticeActionMessage] = useState("");

  // Submissions State
  const [submissions, setSubmissions] = useState<SubmissionData[]>([]);
  const [legacySubmissionsCount, setLegacySubmissionsCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | "All">("All");

  // Detail Drawer State
  const [selectedSub, setSelectedSub] = useState<SubmissionData | null>(null);
  const [editingNotes, setEditingNotes] = useState("");
  const [editingFollowUp, setEditingFollowUp] = useState("");
  const [editingStatus, setEditingStatus] = useState<SubmissionStatus>("New");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Printable Form
  const [printingSub, setPrintingSub] = useState<SubmissionData | null>(null);

  // Users Management State (Principal only)
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userTabFilter, setUserTabFilter] = useState<"pending" | "approved" | "rejected" | "all">("all");
  const [userActionMessage, setUserActionMessage] = useState("");
  const [accessModalUser, setAccessModalUser] = useState<AdminUser | null>(null);
  const [accessModalMode, setAccessModalMode] = useState<"approve" | "edit">("edit");
  const [draftPermissions, setDraftPermissions] = useState<StaffPermissions>({ ...DEFAULT_STAFF_PERMISSIONS });
  const [draftRole, setDraftRole] = useState<"staff" | "principal">("staff");
  const [draftBranch, setDraftBranch] = useState<"Bharti Vidyapeeth" | "Ambegaon">("Bharti Vidyapeeth");
  const [accessSaving, setAccessSaving] = useState(false);
  const [accessError, setAccessError] = useState("");

  type NavTab = "home" | "applications" | "enquiries" | "users" | "notices" | "videos" | "feedback";
  const isPrincipal = Boolean(currentUser?.role === "principal" && currentUser?.approved && !currentUser?.rejected);
  const canApplications = hasSectionPermission(currentUser, "applications");
  const canEnquiries = hasSectionPermission(currentUser, "enquiries");
  const canNotices = hasSectionPermission(currentUser, "notices");
  const canVideos = hasSectionPermission(currentUser, "videos");
  const canFeedback = hasSectionPermission(currentUser, "feedback");
  const canUsers = hasSectionPermission(currentUser, "users");
  const canOverview = canApplications || canEnquiries;

  const allowedNavTabs: NavTab[] = [];
  if (canOverview) allowedNavTabs.push("home");
  if (canApplications) allowedNavTabs.push("applications");
  if (canEnquiries) allowedNavTabs.push("enquiries");
  if (canNotices) allowedNavTabs.push("notices");
  if (canVideos) allowedNavTabs.push("videos");
  if (canFeedback) allowedNavTabs.push("feedback");
  if (canUsers) allowedNavTabs.push("users");

  const getFirstAllowedNav = (u: AdminUser): NavTab => {
    const apps = hasSectionPermission(u, "applications");
    const enqs = hasSectionPermission(u, "enquiries");
    if (apps || enqs) return "home";
    if (hasSectionPermission(u, "notices")) return "notices";
    if (hasSectionPermission(u, "videos")) return "videos";
    if (hasSectionPermission(u, "feedback")) return "feedback";
    if (hasSectionPermission(u, "users")) return "users";
    return "home";
  };

  const navigate = (path: string) => {
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Check authentication on mount and enforce inactivity timeout
  useEffect(() => {
    const redirectSignedOut = () => {
      const lastErr = getLastAuthError();
      if (lastErr === SESSION_EXPIRED_MESSAGE) {
        navigate("/login?reason=expired");
      } else if (lastErr) {
        navigate("/login?reason=inactive");
      } else {
        navigate("/login");
      }
    };

    getCurrentUser().then((user) => {
      if (!user) {
        redirectSignedOut();
      } else {
        setCurrentUser(user);
        if (user.role === "staff") {
          setBranchFilter(user.branch);
        }
        setActiveNav(getFirstAllowedNav(user));
        setAuthChecking(false);
      }
    });

    // Activity tracking: touch session only on genuine user interaction (throttled)
    let lastTouch = Date.now();
    const handleActivity = () => {
      const now = Date.now();
      if (now - lastTouch > 15000) {
        lastTouch = now;
        touchSession();
      }
    };

    window.addEventListener("mousemove", handleActivity, { passive: true });
    window.addEventListener("keydown", handleActivity, { passive: true });
    window.addEventListener("click", handleActivity, { passive: true });
    window.addEventListener("touchstart", handleActivity, { passive: true });

    // Periodic session expiry & live permission check every 30 seconds (passive — does not touchSession)
    const interval = setInterval(async () => {
      const user = await getCurrentUser();
      if (!user) {
        redirectSignedOut();
      } else {
        if (user.role === "staff") {
          setBranchFilter(user.branch);
        }
        setCurrentUser((prev) => {
          if (!prev) return user;
          const changed =
            prev.role !== user.role ||
            prev.approved !== user.approved ||
            prev.rejected !== user.rejected ||
            prev.branch !== user.branch ||
            JSON.stringify(prev.permissions) !== JSON.stringify(user.permissions);
          return changed ? user : prev;
        });
      }
    }, 30000);

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("click", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  const CURRENT_BRANCH_IDS = c.branches.items.map((b) => b.id) as string[];
  const isLegacyBranch = (branchName: string | undefined): boolean => {
    if (!branchName) return false;
    return !CURRENT_BRANCH_IDS.includes(branchName) && branchName !== "All" && branchName !== "All Branches";
  };

  const loadSubmissionsData = async () => {
    if (!currentUser) return;
    let typeFilter: "application" | "enquiry" | undefined;
    if (activeNav === "applications") {
      if (!canApplications) {
        setSubmissions([]);
        return;
      }
      typeFilter = "application";
    } else if (activeNav === "enquiries") {
      if (!canEnquiries) {
        setSubmissions([]);
        return;
      }
      typeFilter = "enquiry";
    } else {
      if (canApplications && canEnquiries) {
        typeFilter = undefined;
      } else if (canApplications) {
        typeFilter = "application";
      } else if (canEnquiries) {
        typeFilter = "enquiry";
      } else {
        setSubmissions([]);
        return;
      }
    }

    setLoading(true);
    try {
      const isLegacyFilter = branchFilter === "legacy";
      const effectiveBranch =
        currentUser.role === "staff"
          ? currentUser.branch
          : isLegacyFilter
          ? undefined
          : branchFilter;

      const data = await listSubmissions({
        type: typeFilter,
        branch: effectiveBranch,
        status: statusFilter,
        search,
      });

      const countLegacy = data.filter((item) =>
        isLegacyBranch(item.preferredBranch || item.branch)
      ).length;
      setLegacySubmissionsCount(countLegacy);

      let filtered =
        currentUser.role === "staff"
          ? data.filter((item) => {
              const b = (item.branch || item.preferredBranch || "").toLowerCase();
              return b.includes(currentUser.branch.toLowerCase());
            })
          : data;

      if (isLegacyFilter) {
        filtered = filtered.filter((item) =>
          isLegacyBranch(item.preferredBranch || item.branch)
        );
      }

      setSubmissions(filtered);
    } catch (err) {
      console.error("Failed to load submissions", err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsersData = async () => {
    if (!isPrincipal) return;
    setUsersLoading(true);
    try {
      const users = await listUsers();
      setUsersList(users);
    } catch (err) {
      console.error("Failed to load users", err);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadNoticesData = () => {
    setAllNotices(getAllNotices());
  };

  useEffect(() => {
    loadNoticesData();
    return subscribeToNotices(loadNoticesData);
  }, []);

  useEffect(() => {
    if (!authChecking && currentUser) {
      if (currentUser.role === "staff" && !currentUser.approved) return;
      if (allowedNavTabs.length > 0 && !allowedNavTabs.includes(activeNav)) {
        setActiveNav(allowedNavTabs[0]);
        return;
      }
      if (activeNav === "users" && canUsers) {
        loadUsersData();
      } else if (activeNav === "notices" && canNotices) {
        loadNoticesData();
      } else if ((activeNav === "videos" && canVideos) || (activeNav === "feedback" && canFeedback)) {
        // Handled by sub-managers
      } else if (
        (activeNav === "applications" && canApplications) ||
        (activeNav === "enquiries" && canEnquiries) ||
        (activeNav === "home" && canOverview)
      ) {
        loadSubmissionsData();
      } else {
        setSubmissions([]);
      }
    }
  }, [authChecking, currentUser, activeNav, branchFilter, statusFilter, search, canApplications, canEnquiries, canNotices, canVideos, canFeedback, canUsers]);

  
  const handleOpenCreateNotice = () => {
    if (!canNotices) return;
    setEditingNotice(null);
    setNoticeFormTitle("");
    setNoticeFormCategory("Admission");
    setNoticeFormAudience("public");
    setNoticeFormBranch("All branches");
    setNoticeFormPublishDate(new Date().toISOString().split("T")[0]);
    setNoticeFormExpiryDate("");
    setNoticeFormPinned(false);
    setNoticeFormContent("");
    setIsNoticeModalOpen(true);
  };

  const handleOpenEditNotice = (item: NoticeItem) => {
    if (!canNotices) return;
    setEditingNotice(item);
    setNoticeFormTitle(item.title);
    setNoticeFormCategory(item.category);
    setNoticeFormAudience(item.audience);
    setNoticeFormBranch(item.branch);
    setNoticeFormPublishDate(item.publishDate);
    setNoticeFormExpiryDate(item.expiryDate || "");
    setNoticeFormPinned(item.pinned);
    setNoticeFormContent(item.content);
    setIsNoticeModalOpen(true);
  };

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canNotices) return;
    if (!noticeFormTitle.trim() || !noticeFormContent.trim()) {
      alert("Please fill in both title and content for the notice.");
      return;
    }

    const payload = {
      title: noticeFormTitle.trim(),
      category: noticeFormCategory,
      audience: noticeFormAudience,
      branch: noticeFormBranch,
      publishDate: noticeFormPublishDate,
      expiryDate: noticeFormExpiryDate || undefined,
      pinned: noticeFormPinned,
      content: noticeFormContent.trim(),
      authorRole: isPrincipal ? "Principal" : "Staff",
      authorName: currentUser?.name || currentUser?.fullName || (currentUser as any)?.username || "Principal",
    };

    if (editingNotice) {
      updateNotice(editingNotice.id, payload);
      setNoticeActionMessage("Notice updated successfully!");
    } else {
      addNotice(payload);
      setNoticeActionMessage("New notice published successfully!");
    }

    setIsNoticeModalOpen(false);
    setTimeout(() => setNoticeActionMessage(""), 3500);
  };

  const handleDeleteNotice = (id: string, title: string) => {
    if (!canNotices) return;
    if (window.confirm(`Are you sure you want to delete the notice: "${title}"?`)) {
      deleteNotice(id);
      setNoticeActionMessage("Notice deleted successfully.");
      setTimeout(() => setNoticeActionMessage(""), 3500);
    }
  };

  const handleTogglePin = (id: string) => {
    if (!canNotices) return;
    togglePinNotice(id);
  };

  const openAccessModal = (targetUser: AdminUser, mode: "approve" | "edit") => {
    setAccessModalUser(targetUser);
    setAccessModalMode(mode);
    setAccessError("");
    setDraftRole(targetUser.role === "principal" ? "principal" : "staff");
    setDraftBranch(targetUser.branch === "Ambegaon" ? "Ambegaon" : "Bharti Vidyapeeth");
    setDraftPermissions(
      mode === "approve"
        ? { ...DEFAULT_STAFF_PERMISSIONS }
        : normalizePermissions(targetUser.permissions, targetUser.role)
    );
  };

  const toggleDraftPermission = (key: StaffPermissionKey) => {
    setDraftPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveAccessModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessModalUser || !isPrincipal) return;
    setAccessError("");
    setAccessSaving(true);

    try {
      const targetName = accessModalUser.name || accessModalUser.fullName;

      if (accessModalMode === "approve") {
        const ok = await approveUser(accessModalUser.id, draftPermissions);
        if (!ok) {
          setAccessError("Could not approve user with selected permissions.");
          return;
        }
        const labels = getEnabledPermissionLabels(draftPermissions);
        setUserActionMessage(
          `Approved ${targetName} (${labels.length > 0 ? labels.join(", ") : "No tasks assigned"})`
        );
      } else if (draftRole !== accessModalUser.role) {
        if (accessModalUser.id === currentUser?.id && draftRole !== "principal") {
          setAccessError("You cannot demote your own Principal account.");
          return;
        }
        const roleRes = await setUserRole(accessModalUser.id, draftRole, {
          branch: draftBranch,
          permissions: draftPermissions,
        });
        if (!roleRes.success) {
          setAccessError(roleRes.error || "Could not update user role.");
          return;
        }
        setUserActionMessage(
          draftRole === "principal"
            ? `Promoted ${targetName} to Principal (Full Access)`
            : `Updated ${targetName} to Staff (${draftBranch})`
        );
      } else if (accessModalUser.role === "staff") {
        const ok = await updateUserPermissions(accessModalUser.id, draftPermissions);
        if (!ok) {
          setAccessError("Could not update staff permissions.");
          return;
        }
        const labels = getEnabledPermissionLabels(draftPermissions);
        setUserActionMessage(
          `Updated permissions for ${targetName}: ${labels.length > 0 ? labels.join(", ") : "None"}`
        );
      }

      setAccessModalUser(null);
      setTimeout(() => setUserActionMessage(""), 3500);
      loadUsersData();
    } finally {
      setAccessSaving(false);
    }
  };

  const handleApproveUser = async (userId: string, userName: string) => {
    const res = await approveUser(userId, { ...DEFAULT_STAFF_PERMISSIONS });
    if (res) {
      setUserActionMessage(`Approved account for ${userName} (Applications & Enquiries)`);
      setTimeout(() => setUserActionMessage(""), 3000);
      loadUsersData();
    }
  };

  const handleRejectUser = async (userId: string, userName: string) => {
    if (userId === currentUser?.id) {
      alert("You cannot revoke or reject your own Principal account.");
      return;
    }
    if (window.confirm(`Decline access request for ${userName}?`)) {
      const res = await rejectUser(userId);
      if (res) {
        setUserActionMessage(`Declined account for ${userName}`);
        setTimeout(() => setUserActionMessage(""), 3000);
        setAccessModalUser(null);
        loadUsersData();
      }
    }
  };

  const handleRestoreUser = async (userId: string, userName: string) => {
    const res = await restoreUser(userId);
    if (res) {
      setUserActionMessage(`Restored account for ${userName} to pending review`);
      setTimeout(() => setUserActionMessage(""), 3000);
      loadUsersData();
    }
  };

  const handleOpenDetail = (sub: SubmissionData) => {
    setSelectedSub(sub);
    setEditingNotes(sub.notes || "");
    setEditingFollowUp(sub.followUpDate || "");
    setEditingStatus(sub.status || "New");
    setSaveSuccess(false);
  };

  const handleSaveDetail = async () => {
    if (!selectedSub) return;
    try {
      await updateSubmission(selectedSub.collection, selectedSub.id, {
        notes: editingNotes,
        followUpDate: editingFollowUp,
        status: editingStatus,
      });
      setSelectedSub((prev) =>
        prev
          ? {
              ...prev,
              notes: editingNotes,
              followUpDate: editingFollowUp,
              status: editingStatus,
            }
          : null
      );
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      await loadSubmissionsData();
    } catch (err) {
      console.error("Failed to update submission", err);
    }
  };

  const handleDelete = async (collectionName: "applications" | "enquiries", id: string, name: string) => {
    if (window.confirm(`Are you sure you want to permanently delete submission record for "${name}"?`)) {
      await deleteSubmission(collectionName, id);
      setSelectedSub(null);
      await loadSubmissionsData();
    }
  };

  // Mitigate CSV Formula Injection (CWE-1236)
  // Covers cells starting with tab, carriage return, newline, or whitespace followed by = + - @
  // Wraps every cell in double quotes, with inner quotes doubled
  const sanitizeCSVCell = (val: unknown): string => {
    if (val === null || val === undefined) return '""';
    let str = String(val);
    if (/^[\t\r\n]|^(\s*[=+\-@])/.test(str)) {
      str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
  };

  // CSV Export
  const exportToCSV = () => {
    if (!submissions.length) {
      alert("No submissions available to export.");
      return;
    }

    const headers = [
      "Reference No",
      "Type",
      "Created At",
      "Status",
      "Branch",
      "Class / Age",
      "Candidate / Parent Name",
      "Phone / WhatsApp",
      "Email",
      "Gender",
      "DOB",
      "Address Line 1",
      "Address Line 2",
      "Notes",
      "Follow-up Date",
    ];

    const rows = submissions.map((s) => [
      sanitizeCSVCell(s.referenceNo),
      sanitizeCSVCell(s.type),
      sanitizeCSVCell(new Date(s.createdAt).toLocaleString("en-IN")),
      sanitizeCSVCell(s.status),
      sanitizeCSVCell(s.branch || s.preferredBranch || ""),
      sanitizeCSVCell(s.appliedClass || s.age || ""),
      sanitizeCSVCell(s.name || `${s.firstName || ""} ${s.surname || ""}`),
      sanitizeCSVCell(s.contactNumber || s.phone || ""),
      sanitizeCSVCell(s.email || ""),
      sanitizeCSVCell(s.gender || ""),
      sanitizeCSVCell(s.dateOfBirth || ""),
      sanitizeCSVCell(s.addressLine1 || ""),
      sanitizeCSVCell(s.addressLine2 || ""),
      sanitizeCSVCell(s.notes || ""),
      sanitizeCSVCell(s.followUpDate || ""),
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `genius_champs_${currentUser?.role === "staff" ? currentUser.branch : "all"}_submissions_${
        new Date().toISOString().split("T")[0]
      }.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = (sub: SubmissionData) => {
    setPrintingSub(sub);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getStatusPillClass = (status: string) => {
    switch (status) {
      case "New":
        return "dash-pill--new";
      case "Contacted":
        return "dash-pill--contacted";
      case "Visit scheduled":
        return "dash-pill--visit";
      case "Admitted":
        return "dash-pill--admitted";
      case "Not interested":
        return "dash-pill--not-interested";
      default:
        return "dash-pill--new";
    }
  };

  if (authChecking) {
    return (
      <div className="admin-loading-screen">
        <div className="admin-loading-spinner" />
        <p>Verifying credentials...</p>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  if (currentUser.role === "staff" && !currentUser.approved) {
    return (
      <div className="admin-auth-page">
        <div className="admin-auth-topbar">
          <button
            type="button"
            className="link-btn link-btn--back inline-arrow-link"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={16} color="var(--navy)" strokeWidth={2} />
            <span>Back to website</span>
          </button>
        </div>

        <div className="admin-auth-split-layout" style={{ maxWidth: "600px", margin: "0 auto", padding: "2rem 1rem" }}>
          <main className="admin-auth-card" style={{ width: "100%", textAlign: "center", padding: "2.5rem 2rem" }}>
            <div style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              background: "#fef3c7",
              color: "#d97706",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.5rem"
            }}>
              <Clock size={36} strokeWidth={2.2} />
            </div>

            <h1 className="admin-auth-title" style={{ fontSize: "24px", marginBottom: "0.5rem" }}>
              Waiting for Approval
            </h1>
            <p className="admin-auth-desc" style={{ marginBottom: "1.5rem" }}>
              Your staff registration is currently pending review by the school principal.
            </p>

            <div style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "1.25rem",
              textAlign: "left",
              marginBottom: "1.5rem",
              fontSize: "14px"
            }}>
              <div style={{ marginBottom: "8px" }}>
                <span style={{ color: "var(--muted)", fontWeight: 500 }}>Staff Name: </span>
                <strong>{currentUser.name || currentUser.fullName}</strong>
              </div>
              <div style={{ marginBottom: "8px" }}>
                <span style={{ color: "var(--muted)", fontWeight: 500 }}>Email Address: </span>
                <strong>{currentUser.email}</strong>
              </div>
              <div style={{ marginBottom: "8px" }}>
                <span style={{ color: "var(--muted)", fontWeight: 500 }}>Assigned Campus: </span>
                <strong>{currentUser.branch}</strong>
              </div>
              <div>
                <span style={{ color: "var(--muted)", fontWeight: 500 }}>Approval Status: </span>
                <span className="dash-pill dash-pill--review" style={{ display: "inline-flex" }}>Pending Authorization</span>
              </div>
            </div>

            <p style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "1.75rem", lineHeight: 1.5 }}>
              Staff accounts cannot access administration data until approved by the principal. Please check back later or contact the school office.
            </p>

            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                className="button button--primary"
                onClick={() => window.location.reload()}
              >
                Check Approval Status
              </button>
              <button
                type="button"
                className="button button--outline"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Dashboard Stats Calculations
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()).getTime();

  const countToday = submissions.filter((s) => new Date(s.createdAt).getTime() >= startOfDay).length;
  const enquiriesThisWeekCount = submissions.filter(
    (s) => s.type === "enquiry" && new Date(s.createdAt).getTime() >= startOfWeek
  ).length;

  const appCount = submissions.filter((s) => s.type === "application").length;
  const admittedCount = submissions.filter((s) => s.status === "Admitted").length;
  const visitsScheduledCount = submissions.filter((s) => s.status === "Visit scheduled").length;

  // Follow-ups calculations
  const followUpsDueList = submissions
    .filter((s) => s.followUpDate)
    .sort((a, b) => (a.followUpDate! > b.followUpDate! ? 1 : -1));

  const followUpsDueTodayOrOverdue = followUpsDueList.filter(
    (s) => s.followUpDate! <= todayStr
  );
  const pendingFollowUpsCount = followUpsDueTodayOrOverdue.length;

  const pendingUsersCount = usersList.filter((u) => u.status === "pending").length;

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Donut chart calculations
  const statusCounts = {
    New: submissions.filter((s) => s.status === "New").length,
    Review: submissions.filter((s) => s.status === "Contacted").length,
    Visit: submissions.filter((s) => s.status === "Visit scheduled").length,
    Admitted: submissions.filter((s) => s.status === "Admitted").length,
    NotInterested: submissions.filter((s) => s.status === "Not interested").length,
  };
  const totalDonut = submissions.length || 1;
  const circumference = 2 * Math.PI * 45; // ~282.74

  let accumulatedPercent = 0;
  const donutSegments = [
    { label: "New", count: statusCounts.New, color: "#29b6f6" },
    { label: "Under review", count: statusCounts.Review, color: "#ffd54f" },
    { label: "Visit scheduled", count: statusCounts.Visit, color: "#66bb6a" },
    { label: "Admitted", count: statusCounts.Admitted, color: "#16a34a" },
    { label: "Not interested", count: statusCounts.NotInterested, color: "#94a3b8" },
  ].map((item) => {
    const pct = item.count / totalDonut;
    const strokeDash = pct * circumference;
    const offset = -accumulatedPercent * circumference;
    accumulatedPercent += pct;
    return { ...item, strokeDash, offset };
  });

  // Branch statistics calculations
  const branchCounts = {
    bharti: submissions.filter((s) => (s.branch || s.preferredBranch || "").includes("Bharti")).length,
    ambegaon: submissions.filter((s) => (s.branch || s.preferredBranch || "").includes("Ambegaon")).length,
    legacy: submissions.filter((s) => {
      const b = s.branch || s.preferredBranch || "";
      return b && !b.includes("Bharti") && !b.includes("Ambegaon");
    }).length,
  };
  const maxBranchCount = Math.max(branchCounts.bharti, branchCounts.ambegaon, branchCounts.legacy, 1);

  return (
    <div className="dash-shell">
      {/* Printable Paper Form View (Hidden on screen, visible during window.print) */}
      {printingSub && (
        <div className="printable-application-sheet" aria-hidden="true">
          <div className="print-header">
            <div className="print-header__title">
              <h2>EDUKIDS FOUNDATION'S</h2>
              <h1>Genius Champ's Pre-School</h1>
              <p>CAMPUSES: Bharti Vidyapeeth (Katraj) • Ambegaon | Pune</p>
              <h3>ADMISSION APPLICATION FORM (OFFICIAL COPY)</h3>
            </div>
            <div className="print-photo-box">
              <span>Affix Recent Passport Size Photograph</span>
            </div>
          </div>

          <div className="print-meta-row">
            <div><strong>Application Ref No:</strong> {printingSub.referenceNo}</div>
            <div><strong>Admission Date:</strong> {printingSub.admissionDate || printingSub.createdAt.split("T")[0]}</div>
            <div><strong>Class Applied:</strong> {printingSub.appliedClass || "Play Group"}</div>
            <div><strong>Branch:</strong> {printingSub.preferredBranch || printingSub.branch}</div>
          </div>

          <table className="print-table">
            <tbody>
              <tr>
                <td style={{ width: "35%" }}><strong>1. Name of Candidate:</strong></td>
                <td>
                  <strong>Surname:</strong> {printingSub.surname || "—"} &nbsp;&nbsp;|&nbsp;&nbsp;
                  <strong>First Name:</strong> {printingSub.firstName || "—"} &nbsp;&nbsp;|&nbsp;&nbsp;
                  <strong>Father Name:</strong> {printingSub.fatherName || "—"}
                </td>
              </tr>
              <tr>
                <td><strong>Mother's Name:</strong></td>
                <td>{printingSub.motherName || "—"}</td>
              </tr>
              <tr>
                <td><strong>2. Date of Birth:</strong></td>
                <td>{printingSub.dateOfBirth || "—"}</td>
              </tr>
              <tr>
                <td><strong>3. Gender:</strong></td>
                <td>{printingSub.gender || "—"}</td>
              </tr>
              <tr>
                <td><strong>4. Residential Address:</strong></td>
                <td>
                  {printingSub.addressLine1 || "—"}
                  {printingSub.addressLine2 ? `, ${printingSub.addressLine2}` : ""}
                </td>
              </tr>
              <tr>
                <td><strong>5. Contact / WhatsApp:</strong></td>
                <td><strong>+91 {printingSub.contactNumber || printingSub.phone || "—"}</strong></td>
              </tr>
              <tr>
                <td><strong>Preferred Branch:</strong></td>
                <td>{printingSub.preferredBranch || printingSub.branch || "—"}</td>
              </tr>
              <tr>
                <td><strong>Required Documents:</strong></td>
                <td>
                  A) 5 passport size photos:{" "}
                  <strong>{printingSub.documentsChecked?.photos ? "Ticked by parent (not verified)" : "Not ticked"}</strong>
                  &nbsp;&nbsp;|&nbsp;&nbsp;
                  B) Birth certificate (photocopy):{" "}
                  <strong>{printingSub.documentsChecked?.birthCert ? "Ticked by parent (not verified)" : "Not ticked"}</strong>
                  <br />
                  <small style={{ color: "#666" }}>
                    (Staff confirm papers in person and record in notes)
                  </small>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="print-declaration">
            <p>
              <strong>Parent's Declaration:</strong> I hereby declare that the above information given is correct.
              (Application form of my ward). I agree that the school may contact me and store this information for admission purposes.
            </p>
            <p style={{ marginTop: "6px", fontSize: "11px", color: "#333" }}>
              <strong>Consent given:</strong> yes, policy version {printingSub.consentVersion || POLICY_LAST_UPDATED}
            </p>
          </div>

          <div className="print-signatures">
            <div className="print-sig-col">
              <div className="print-sig-line" />
              <span>Parent's / Guardian's Signature</span>
            </div>
            <div className="print-sig-col">
              <div className="print-sig-line" />
              <span>Authorised Signatory (School Office)</span>
            </div>
          </div>
        </div>
      )}

      {/* Left Sidebar (Desktop & Tablet) */}
      <aside className="dash-sidebar" aria-label="Admin Navigation">
        <div className="dash-sidebar__top">
          <button
            type="button"
            className="dash-sidebar-logo-btn"
            onClick={() => navigate("/")}
            title="School Website Homepage"
          >
            <img src={c.brand.logo} alt="Genius Champ's Logo" className="dash-sidebar-logo-img" />
          </button>

          <nav className="dash-sidebar__nav">
            {canOverview && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "home" ? "active" : ""}`}
                onClick={() => setActiveNav("home")}
                title="Dashboard Home"
              >
                <Home size={20} />
                <span>Home</span>
              </button>
            )}

            {canApplications && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "applications" ? "active" : ""}`}
                onClick={() => setActiveNav("applications")}
                title="Full Applications"
              >
                <FileText size={20} />
                <span>Applications</span>
              </button>
            )}

            {canEnquiries && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "enquiries" ? "active" : ""}`}
                onClick={() => setActiveNav("enquiries")}
                title="Short Enquiries"
              >
                <MessageSquare size={20} />
                <span>Enquiries</span>
              </button>
            )}

            {canNotices && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "notices" ? "active" : ""}`}
                onClick={() => setActiveNav("notices")}
                title="Notice Board & Announcements"
              >
                <Bell size={20} />
                <span>Notices</span>
                {allNotices.length > 0 && <span className="dash-nav-badge">{allNotices.length}</span>}
              </button>
            )}

            {canVideos && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "videos" ? "active" : ""}`}
                onClick={() => setActiveNav("videos")}
                title="School Videos Manager"
              >
                <Film size={20} />
                <span>Videos</span>
              </button>
            )}

            {canFeedback && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "feedback" ? "active" : ""}`}
                onClick={() => setActiveNav("feedback")}
                title="Parent Feedback & Reviews"
              >
                <Heart size={20} />
                <span>Feedback</span>
              </button>
            )}

            {canUsers && (
              <button
                type="button"
                className={`dash-nav-item ${activeNav === "users" ? "active" : ""}`}
                onClick={() => {
                  setActiveNav("users");
                  loadUsersData();
                }}
                title="Staff User Accounts & Permissions"
              >
                <Users size={20} />
                <span>Users</span>
                {pendingUsersCount > 0 && (
                  <span className="dash-nav-badge">{pendingUsersCount}</span>
                )}
              </button>
            )}
          </nav>
        </div>

        <div className="dash-sidebar__bottom">
          <button
            type="button"
            className="dash-nav-logout-btn"
            onClick={handleLogout}
            title="Logout from Admin Panel"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="dash-bottom-nav" aria-label="Mobile Navigation">
        {canOverview && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "home" ? "active" : ""}`}
            onClick={() => setActiveNav("home")}
          >
            <Home size={18} />
            <span>Home</span>
          </button>
        )}
        {canApplications && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "applications" ? "active" : ""}`}
            onClick={() => setActiveNav("applications")}
          >
            <FileText size={18} />
            <span>Apps</span>
          </button>
        )}
        {canEnquiries && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "enquiries" ? "active" : ""}`}
            onClick={() => setActiveNav("enquiries")}
          >
            <MessageSquare size={18} />
            <span>Enquiries</span>
          </button>
        )}
        {canNotices && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "notices" ? "active" : ""}`}
            onClick={() => setActiveNav("notices")}
          >
            <Bell size={18} />
            <span>Notices</span>
            {allNotices.length > 0 && <span className="dash-nav-badge">{allNotices.length}</span>}
          </button>
        )}
        {canVideos && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "videos" ? "active" : ""}`}
            onClick={() => setActiveNav("videos")}
          >
            <Film size={18} />
            <span>Videos</span>
          </button>
        )}
        {canFeedback && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "feedback" ? "active" : ""}`}
            onClick={() => setActiveNav("feedback")}
          >
            <Heart size={18} />
            <span>Feedback</span>
          </button>
        )}
        {canUsers && (
          <button
            type="button"
            className={`dash-bottom-nav-item ${activeNav === "users" ? "active" : ""}`}
            onClick={() => {
              setActiveNav("users");
              loadUsersData();
            }}
          >
            <Users size={18} />
            <span>Users</span>
            {pendingUsersCount > 0 && <span className="dash-nav-badge">{pendingUsersCount}</span>}
          </button>
        )}
        <button
          type="button"
          className="dash-bottom-nav-item"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </nav>

      {/* Main Content Workspace */}
      <div className="dash-main">
        {/* Top Bar */}
        <header className="dash-topbar">
          <div className="dash-topbar__left">
            <button
              type="button"
              className="dash-topbar-brand"
              onClick={() => navigate("/")}
              title="School Website"
            >
              <img src={c.brand.logo} alt="Logo" />
              <div>
                <strong className="dash-topbar-title">{c.brand.name}</strong>
              </div>
            </button>

            {/* Campus Scope Pill */}
            {currentUser.role === "principal" ? (
              <span className="dash-branch-pill dash-branch-pill--principal">
                All Campuses
              </span>
            ) : (
              <span className="dash-branch-pill dash-branch-pill--staff">
                <MapPin size={12} /> {currentUser.branch}
              </span>
            )}
          </div>

          <div className="dash-topbar__right">
            {(canOverview || isPrincipal) && (
              <button
                type="button"
                className="dash-bell-btn"
                title="Pending follow-ups or alerts"
                onClick={() => setActiveNav(canOverview ? "home" : "users")}
              >
                <Bell size={18} />
                {((canOverview ? pendingFollowUpsCount : 0) + (isPrincipal ? pendingUsersCount : 0)) > 0 && (
                  <span className="dash-bell-count">
                    {(canOverview ? pendingFollowUpsCount : 0) + (isPrincipal ? pendingUsersCount : 0)}
                  </span>
                )}
              </button>
            )}

            <div className="dash-user-menu">
              <div className="dash-user-avatar">
                {(currentUser.name || currentUser.fullName || 'A').charAt(0).toUpperCase()}
              </div>
              <span className="dash-user-name">
                {currentUser.name || currentUser.fullName} ({currentUser.role === "principal" ? "Principal" : "Staff"})
              </span>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="dash-body">
          {/* Page Action Strip & Header */}
          <div className="dash-action-strip">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "var(--navy)", fontFamily: "var(--heading)" }}>
                  {activeNav === "home"
                    ? "Dashboard Overview"
                    : activeNav === "applications"
                    ? "Admissions Management"
                    : activeNav === "enquiries"
                    ? "Inquiries Management"
                    : activeNav === "notices"
                    ? "Notice Board & Announcements"
                    : activeNav === "videos"
                    ? "School Videos Gallery"
                    : activeNav === "feedback"
                    ? "Parent Feedback & Reviews"
                    : "Staff Account Approvals"}
                </h1>
                {(activeNav === "applications" || activeNav === "enquiries") && (
                  <span
                    style={{
                      background: "#e0f2fe",
                      color: "#0369a1",
                      fontSize: "12px",
                      fontWeight: 700,
                      padding: "2px 10px",
                      borderRadius: "999px",
                      border: "1px solid #bae6fd",
                    }}
                  >
                    {submissions.length} {submissions.length === 1 ? "Record" : "Records"}
                  </span>
                )}
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
                {activeNav === "applications"
                  ? "Review, track, and update complete student admission applications across school branches"
                  : activeNav === "enquiries"
                  ? "Manage incoming parent contact inquiries and scheduled visits"
                  : activeNav === "home"
                  ? "Daily admissions snapshot, quick actions, and urgent follow-ups"
                  : ""}
              </p>
            </div>

            <div className="dash-action-buttons">
              {canOverview && (activeNav === "home" || activeNav === "applications" || activeNav === "enquiries") && (
                <button
                  type="button"
                  className="dash-btn-outline"
                  onClick={exportToCSV}
                  title="Download CSV Spreadsheet"
                >
                  <Download size={15} />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {allowedNavTabs.length === 0 && (
            <div className="dash-card" style={{ textAlign: "center", padding: "48px 24px" }}>
              <Lock size={36} color="var(--coral)" style={{ margin: "0 auto 12px" }} />
              <h2 className="dash-card__title" style={{ justifyContent: "center", marginBottom: "8px" }}>
                No Tasks Currently Assigned
              </h2>
              <p className="dash-card__subtitle" style={{ maxWidth: "460px", margin: "0 auto 20px" }}>
                Your staff account is approved, but no dashboard permissions are currently enabled by the Principal.
                Please contact the school Principal if you need access to Notices, Applications, Enquiries, Videos, or Feedback.
              </p>
              <button type="button" className="dash-btn-outline" onClick={handleLogout}>
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          {/* VIEW: HOME OVERVIEW */}
          {activeNav === "home" && canOverview && (
            <>
              {/* Gradient Greeting Card with Static Sun/Star */}
              <section className="dash-greeting-card">
                {/* Background SVG Decoration: Blush Peach Sun, Rays, Pastel Star & Gentle Waves */}
                <svg
                  className="dash-greeting-decor"
                  viewBox="0 0 320 180"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  {/* Blush Peach Sun Cropped at Top-Right */}
                  <circle cx="275" cy="35" r="46" fill="#dba6a6" />

                  {/* Soft Rounded Sun Rays */}
                  <line x1="226" y1="18" x2="214" y2="13" stroke="#dba6a6" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="218" y1="42" x2="205" y2="44" stroke="#dba6a6" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="226" y1="70" x2="216" y2="78" stroke="#dba6a6" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="248" y1="88" x2="243" y2="100" stroke="#dba6a6" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="278" y1="90" x2="282" y2="102" stroke="#dba6a6" strokeWidth="4.5" strokeLinecap="round" />

                  {/* Soft Warm Pastel Yellow 5-point Star */}
                  <polygon
                    points="195,16 198.5,24.5 207,25.5 200.5,31.5 202.5,40 195,35.5 187.5,40 189.5,31.5 183,25.5 191.5,24.5"
                    fill="#efd399"
                  />

                  {/* Gentle Flowing Waves */}
                  <path
                    d="M 110 115 C 160 95, 195 135, 245 115 C 275 102, 295 112, 320 108"
                    stroke="rgba(255, 255, 255, 0.24)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 135 138 C 180 118, 215 158, 265 138 C 290 126, 308 132, 320 128"
                    stroke="rgba(255, 255, 255, 0.16)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="dash-greeting-content">
                  <div className="dash-greeting-date">
                    <Calendar size={14} />
                    <span>{todayFormatted}</span>
                  </div>
                  <h2 className="dash-greeting-title">
                    {getGreeting()}, {currentUser.name || currentUser.fullName}!
                  </h2>
                  <p className="dash-greeting-summary">
                    {countToday} new {countToday === 1 ? "application" : "applications"} received today,{" "}
                    {pendingFollowUpsCount} follow-ups scheduled or due.
                  </p>

                  {/* 3 Summary Tiles */}
                  <div className="dash-greeting-tiles">
                    <div className="dash-greeting-tile">
                      <span className="dash-greeting-tile-label">New Today</span>
                      <span className="dash-greeting-tile-val">{countToday}</span>
                    </div>
                    <div className="dash-greeting-tile">
                      <span className="dash-greeting-tile-label">Follow-ups Due Today</span>
                      <span className="dash-greeting-tile-val">{pendingFollowUpsCount}</span>
                    </div>
                    <div className="dash-greeting-tile">
                      <span className="dash-greeting-tile-label">Visits Scheduled</span>
                      <span className="dash-greeting-tile-val">{visitsScheduledCount}</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Stat Cards Row */}
              <section className="dash-stat-row" aria-label="Key Performance Indicators">
                {canApplications && (
                  <div className="dash-stat-card">
                    <div className="dash-stat-card__top">
                      <span className="dash-stat-card__label">Total Applications</span>
                      <div className="dash-stat-card__icon" style={{ background: "var(--sky-pale)", color: "var(--sky-dark)" }}>
                        <FileText size={18} />
                      </div>
                    </div>
                    <span className="dash-stat-card__val">{appCount}</span>
                    <small style={{ color: "var(--muted)", fontSize: "11px" }}>Full admission forms</small>
                  </div>
                )}

                {canEnquiries && (
                  <div className="dash-stat-card">
                    <div className="dash-stat-card__top">
                      <span className="dash-stat-card__label">Enquiries This Week</span>
                      <div className="dash-stat-card__icon" style={{ background: "var(--yellow-pale)", color: "#92400e" }}>
                        <MessageSquare size={18} />
                      </div>
                    </div>
                    <span className="dash-stat-card__val">{enquiriesThisWeekCount}</span>
                    <small style={{ color: "var(--muted)", fontSize: "11px" }}>Last 7 days</small>
                  </div>
                )}

                {canApplications && (
                  <div className="dash-stat-card">
                    <div className="dash-stat-card__top">
                      <span className="dash-stat-card__label">Admitted</span>
                      <div className="dash-stat-card__icon" style={{ background: "#dcfce7", color: "#166534" }}>
                        <CheckCircle size={18} />
                      </div>
                    </div>
                    <span className="dash-stat-card__val">{admittedCount}</span>
                    <small style={{ color: "var(--muted)", fontSize: "11px" }}>Successfully enrolled</small>
                  </div>
                )}

                <div className="dash-stat-card">
                  <div className="dash-stat-card__top">
                    <span className="dash-stat-card__label">Pending Follow-ups</span>
                    <div className="dash-stat-card__icon" style={{ background: "var(--coral-pale)", color: "var(--coral)" }}>
                      <Clock size={18} />
                    </div>
                  </div>
                  <span className="dash-stat-card__val">{pendingFollowUpsCount}</span>
                  <small style={{ color: "var(--muted)", fontSize: "11px" }}>Action required</small>
                </div>
              </section>

              {/* Two-Column Grid: Left (Follow-ups + Recent Apps) & Right (Status Donut + By Branch) */}
              <div className="dash-grid-2col">
                {/* Left Column */}
                <div className="dash-col">
                  {/* Card 1: Follow-ups Due */}
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <Clock size={20} color="var(--coral)" />
                          Follow-ups Due
                        </h2>
                        <p className="dash-card__subtitle">
                          Parents scheduled for contact or campus follow-up
                        </p>
                      </div>
                      <span className="dash-pill dash-pill--overdue">
                        {followUpsDueList.length} scheduled
                      </span>
                    </div>

                    {followUpsDueList.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "24px 16px", color: "var(--muted)", fontSize: "13px" }}>
                        <CheckCircle size={32} color="var(--green)" style={{ margin: "0 auto 8px" }} />
                        <p>No follow-ups due today. You're all caught up!</p>
                      </div>
                    ) : (
                      <div className="dash-followups-list">
                        {followUpsDueList.slice(0, 5).map((sub) => {
                          const name =
                            sub.type === "application"
                              ? `${sub.firstName || ""} ${sub.surname || ""}`.trim() || "Candidate"
                              : sub.name || "Enquiry";
                          const phoneNum = sub.contactNumber || sub.phone || "";
                          const isOverdue = sub.followUpDate! < todayStr;
                          const isToday = sub.followUpDate === todayStr;
                          const isTomorrow = sub.followUpDate === tomorrowStr;

                          const dueChipText = isOverdue
                            ? `Overdue (${sub.followUpDate})`
                            : isToday
                            ? "Today"
                            : isTomorrow
                            ? "Tomorrow"
                            : sub.followUpDate;

                          return (
                            <div key={sub.id} className="dash-followup-item">
                              <div className="dash-followup-info">
                                <span className="dash-followup-name">{name}</span>
                                <div className="dash-followup-meta">
                                  <span>{sub.appliedClass || sub.age || "Play Group"}</span>
                                  <span>•</span>
                                  <span
                                    className={`dash-pill ${
                                      isOverdue
                                        ? "dash-pill--overdue"
                                        : isToday
                                        ? "dash-pill--review"
                                        : "dash-pill--visit"
                                    }`}
                                    style={{ fontSize: "11px", padding: "2px 8px" }}
                                  >
                                    {dueChipText}
                                  </span>
                                </div>
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <a
                                  href={formatTelLink(phoneNum)}
                                  className="dash-icon-btn"
                                  title={`Call parent +91 ${phoneNum}`}
                                  aria-label={`Call parent +91 ${phoneNum}`}
                                >
                                  <Phone size={18} />
                                </a>
                                <a
                                  href={formatApplicantWhatsAppLink(phoneNum, sub.referenceNo)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="dash-icon-btn dash-icon-btn--wa"
                                  title={`WhatsApp parent +91 ${phoneNum}`}
                                  aria-label={`WhatsApp parent +91 ${phoneNum}`}
                                >
                                  <WhatsAppIcon size={18} color="#25D366" />
                                </a>
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ padding: "6px 10px", fontSize: "12px" }}
                                  onClick={() => handleOpenDetail(sub)}
                                >
                                  <Eye size={12} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Card 2: Recent Applications / Enquiries */}
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <FileText size={20} color="var(--sky-dark)" />
                          {canApplications ? "Recent Applications" : "Recent Enquiries"}
                        </h2>
                        <p className="dash-card__subtitle">
                          Latest student submissions across campuses
                        </p>
                      </div>
                      <button
                        type="button"
                        className="dash-btn-outline"
                        style={{ fontSize: "12px", padding: "4px 10px" }}
                        onClick={() => setActiveNav(canApplications ? "applications" : "enquiries")}
                      >
                        View All
                      </button>
                    </div>

                    {submissions.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "20px 0", color: "var(--muted)", fontSize: "13px" }}>
                        No applications recorded yet.
                      </div>
                    ) : (
                      <div className="dash-recent-list">
                        {submissions.slice(0, 5).map((sub) => {
                          const childName =
                            sub.type === "application"
                              ? `${sub.firstName || ""} ${sub.surname || ""}`.trim() || "Candidate"
                              : sub.name || "Enquiry";
                          const pillClass = getStatusPillClass(sub.status);

                          return (
                            <div key={sub.id} className="dash-recent-item">
                              <div className="dash-recent-main">
                                <span className="dash-class-badge">
                                  {sub.appliedClass || sub.age || "Play Group"}
                                </span>
                                <div className="dash-recent-details">
                                  <strong>{childName}</strong>
                                  <small>
                                    {isLegacyBranch(sub.preferredBranch || sub.branch) ? `Legacy branch (${sub.preferredBranch || sub.branch})` : (sub.preferredBranch || sub.branch || "Bharti Vidyapeeth")} •{" "}
                                    {sub.fatherName ? `Father: ${sub.fatherName}` : `+91 ${sub.contactNumber || sub.phone}`}
                                  </small>
                                </div>
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span className={`dash-pill ${pillClass}`}>{sub.status}</span>
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ padding: "6px 10px", fontSize: "12px" }}
                                  onClick={() => handleOpenDetail(sub)}
                                >
                                  <Eye size={13} /> View
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column */}
                <div className="dash-col">
                  {/* Card 3: Status Overview (Donut Chart) */}
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <CheckCircle size={20} color="var(--green)" />
                          Status Overview
                        </h2>
                        <p className="dash-card__subtitle">
                          Current breakdown of active candidate statuses
                        </p>
                      </div>
                    </div>

                    <div className="dash-donut-wrap">
                      <div className="dash-donut-chart">
                        <svg viewBox="0 0 120 120">
                          {/* Background track circle */}
                          <circle
                            cx="60"
                            cy="60"
                            r="45"
                            fill="none"
                            stroke="#f1f5f9"
                            strokeWidth="16"
                          />
                          {/* Segment arcs */}
                          {donutSegments.map((seg, idx) => (
                            <circle
                              key={idx}
                              cx="60"
                              cy="60"
                              r="45"
                              fill="none"
                              stroke={seg.color}
                              strokeWidth="16"
                              strokeDasharray={`${seg.strokeDash} ${circumference}`}
                              strokeDashoffset={seg.offset}
                              strokeLinecap="round"
                            />
                          ))}
                        </svg>
                        <div className="dash-donut-center">
                          <span className="dash-donut-total">{submissions.length}</span>
                          <span className="dash-donut-sub">Total</span>
                        </div>
                      </div>

                      <div className="dash-donut-legend">
                        {donutSegments.map((seg, idx) => (
                          <div key={idx} className="dash-donut-legend-item">
                            <div className="dash-donut-legend-left">
                              <span className="dash-donut-dot" style={{ background: seg.color }} />
                              <span>{seg.label}</span>
                            </div>
                            <span>{seg.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card 4: By Branch Horizontal Bars */}
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <MapPin size={20} color="var(--sky-dark)" />
                          By Campus Branch
                        </h2>
                        <p className="dash-card__subtitle">
                          Application distribution across three school locations
                        </p>
                      </div>
                    </div>

                    <div className="dash-branch-bars">
                      {/* Bharti Vidyapeeth */}
                      <div className="dash-branch-bar-row">
                        <div className="dash-branch-bar-header">
                          <span>Bharti Vidyapeeth (Katraj)</span>
                          <span>{branchCounts.bharti} ({Math.round((branchCounts.bharti / totalDonut) * 100)}%)</span>
                        </div>
                        <div className="dash-branch-track">
                          <div
                            className="dash-branch-fill"
                            style={{
                              width: `${(branchCounts.bharti / maxBranchCount) * 100}%`,
                              background: "var(--sky)",
                            }}
                          />
                        </div>
                      </div>

                      {/* Ambegaon */}
                      <div className="dash-branch-bar-row">
                        <div className="dash-branch-bar-header">
                          <span>Ambegaon Campus</span>
                          <span>{branchCounts.ambegaon} ({Math.round((branchCounts.ambegaon / totalDonut) * 100)}%)</span>
                        </div>
                        <div className="dash-branch-track">
                          <div
                            className="dash-branch-fill"
                            style={{
                              width: `${(branchCounts.ambegaon / maxBranchCount) * 100}%`,
                              background: "var(--yellow)",
                            }}
                          />
                        </div>
                      </div>

                      {/* Legacy branch (Only shown if legacy documents exist) */}
                      {branchCounts.legacy > 0 && (
                        <div className="dash-branch-bar-row">
                          <div className="dash-branch-bar-header">
                            <span>Legacy branch</span>
                            <span>{branchCounts.legacy} ({Math.round((branchCounts.legacy / totalDonut) * 100)}%)</span>
                          </div>
                          <div className="dash-branch-track">
                            <div
                              className="dash-branch-fill"
                              style={{
                                width: `${(branchCounts.legacy / maxBranchCount) * 100}%`,
                                background: "var(--coral)",
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* VIEW: APPLICATIONS & ENQUIRIES TABLE/CARDS */}
          {((activeNav === "applications" && canApplications) || (activeNav === "enquiries" && canEnquiries)) && (
            <div className="dash-card">
              {/* Controls & Filter Bar */}
              <div className="dash-filter-bar">
                <div className="dash-filter-search-wrap">
                  <Search size={16} className="dash-filter-search-icon" />
                  <input
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Search name, phone, ref #..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="dash-filter-search-input"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="dash-filter-clear-btn"
                      title="Clear search"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="dash-filter-dropdowns">
                  {currentUser.role === "principal" ? (
                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      className="dash-filter-select"
                    >
                      <option value="All">All Branches</option>
                      {c.branches.items.map((b) => (
                        <option key={b.id} value={b.id}>{b.displayLabel}</option>
                      ))}
                      {legacySubmissionsCount > 0 && (
                        <option value="legacy">Legacy branch ({legacySubmissionsCount})</option>
                      )}
                    </select>
                  ) : (
                    <span className="dash-branch-pill dash-branch-pill--staff">
                      <MapPin size={12} /> {currentUser.branch}
                    </span>
                  )}

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="dash-filter-select"
                  >
                    <option value="All">All Statuses</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Visit scheduled">Visit scheduled</option>
                    <option value="Admitted">Admitted</option>
                    <option value="Not interested">Not interested</option>
                  </select>

                  {(search || branchFilter !== "All" || statusFilter !== "All") && (
                    <button
                      type="button"
                      className="dash-filter-reset-btn"
                      onClick={() => {
                        setSearch("");
                        setBranchFilter("All");
                        setStatusFilter("All");
                      }}
                      title="Reset all filters"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--muted)" }}>
                  <p style={{ margin: 0, fontSize: "14px" }}>Loading records...</p>
                </div>
              ) : submissions.length === 0 ? (
                <div className="dash-empty-state">
                  <div className="dash-empty-state__icon">
                    <FileText size={32} />
                  </div>
                  <h3 className="dash-empty-state__title">No records found</h3>
                  <p className="dash-empty-state__text">
                    {search || branchFilter !== "All" || statusFilter !== "All"
                      ? "No records match your active search or filter selection. Try adjusting or resetting them."
                      : "No records found matching your filters."}
                  </p>
                  {(search || branchFilter !== "All" || statusFilter !== "All") && (
                    <button
                      type="button"
                      className="dash-btn-outline"
                      style={{ marginTop: "14px" }}
                      onClick={() => {
                        setSearch("");
                        setBranchFilter("All");
                        setStatusFilter("All");
                      }}
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="dash-table-wrap dash-table-desktop">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Ref #</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Candidate / Parent</th>
                        <th>Class / Age</th>
                        <th>Branch</th>
                        <th>Contact</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.map((sub) => {
                        const displayName =
                          sub.type === "application"
                            ? `${sub.firstName || ""} ${sub.surname || ""}`.trim() || "Candidate"
                            : sub.name || "Enquiry";
                        const phoneNum = sub.contactNumber || sub.phone || "";
                        const pillClass = getStatusPillClass(sub.status);

                        return (
                          <tr key={sub.id}>
                            <td>
                              <strong
                                style={{ color: "var(--sky-dark)", cursor: "pointer" }}
                                onClick={() => handleOpenDetail(sub)}
                              >
                                {sub.referenceNo}
                              </strong>
                            </td>
                            <td>
                              <span className={`dash-pill ${sub.type === "application" ? "dash-pill--new" : "dash-pill--review"}`}>
                                {sub.type === "application" ? "Application" : "Enquiry"}
                              </span>
                            </td>
                            <td>
                              {new Date(sub.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </td>
                            <td>
                              <strong>{displayName}</strong>
                              {sub.fatherName && (
                                <small style={{ display: "block", color: "var(--muted)" }}>
                                  Father: {sub.fatherName}
                                </small>
                              )}
                            </td>
                            <td>
                              {isLegacyBranch(sub.preferredBranch || sub.branch) ? (
                                <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: 700 }}>
                                  Legacy branch ({sub.preferredBranch || sub.branch})
                                </span>
                              ) : (
                                sub.preferredBranch || sub.branch || "—"
                              )}
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <span>+91 {phoneNum}</span>
                                <a
                                  href={formatTelLink(phoneNum)}
                                  className="dash-icon-btn"
                                  title={`Call parent +91 ${phoneNum}`}
                                  aria-label={`Call parent +91 ${phoneNum}`}
                                >
                                  <Phone size={16} />
                                </a>
                                <a
                                  href={formatApplicantWhatsAppLink(phoneNum, sub.referenceNo)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="dash-icon-btn dash-icon-btn--wa"
                                  title={`WhatsApp parent +91 ${phoneNum}`}
                                  aria-label={`WhatsApp parent +91 ${phoneNum}`}
                                >
                                  <WhatsAppIcon size={16} color="#25D366" />
                                </a>
                              </div>
                            </td>
                            <td>
                              <span className={`dash-pill ${pillClass}`}>{sub.status}</span>
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ padding: "4px 8px", fontSize: "11px" }}
                                  onClick={() => handleOpenDetail(sub)}
                                >
                                  <Eye size={12} /> View
                                </button>
                                {sub.type === "application" && (
                                  <button
                                    type="button"
                                    className="dash-btn-outline"
                                    style={{ padding: "4px 8px", fontSize: "11px" }}
                                    onClick={() => handlePrint(sub)}
                                    title="Print paper copy"
                                  >
                                    <Printer size={12} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
              </div>

              {/* Mobile Card Stack View */}
              <div className="dash-card-stack">
                {submissions.map((sub) => {
                  const displayName =
                    sub.type === "application"
                      ? `${sub.firstName || ""} ${sub.surname || ""}`.trim() || "Candidate"
                      : sub.name || "Enquiry";
                  const phoneNum = sub.contactNumber || sub.phone || "";
                  const pillClass = getStatusPillClass(sub.status);

                  return (
                    <div key={sub.id} className="dash-stack-item">
                      <div className="dash-stack-header">
                        <div>
                          <strong style={{ fontSize: "15px", color: "var(--navy)" }}>{displayName}</strong>
                          <div style={{ fontSize: "12px", color: "var(--muted)" }}>Ref: {sub.referenceNo}</div>
                        </div>
                        <span className={`dash-pill ${pillClass}`}>{sub.status}</span>
                      </div>

                      <div className="dash-stack-body">
                        <div><strong>Class:</strong> {sub.appliedClass || sub.age || "Play Group"}</div>
                        <div>
                          <strong>Campus:</strong>{" "}
                          {isLegacyBranch(sub.preferredBranch || sub.branch) ? (
                            <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: 700 }}>
                              Legacy branch ({sub.preferredBranch || sub.branch})
                            </span>
                          ) : (
                            sub.preferredBranch || sub.branch || "—"
                          )}
                        </div>
                        <div><strong>Phone:</strong> +91 {phoneNum}</div>
                      </div>

                      <div className="dash-stack-actions">
                        <button
                          type="button"
                          className="dash-btn-outline"
                          style={{ flex: 1, justifyContent: "center" }}
                          onClick={() => handleOpenDetail(sub)}
                        >
                          <Eye size={14} /> View Details
                        </button>
                        <a
                          href={formatTelLink(phoneNum)}
                          className="dash-icon-btn"
                          title={`Call parent +91 ${phoneNum}`}
                          aria-label={`Call parent +91 ${phoneNum}`}
                        >
                          <Phone size={18} />
                        </a>
                        <a
                          href={formatApplicantWhatsAppLink(phoneNum, sub.referenceNo)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dash-icon-btn dash-icon-btn--wa"
                          title={`WhatsApp parent +91 ${phoneNum}`}
                          aria-label={`WhatsApp parent +91 ${phoneNum}`}
                        >
                          <WhatsAppIcon size={18} color="#25D366" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
            )}
            </div>
          )}

          {/* VIEW: NOTICE BOARD MANAGEMENT */}
          {activeNav === "notices" && canNotices && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {noticeActionMessage && (
                <div className="admin-success-toast">
                  <Check size={16} /> {noticeActionMessage}
                </div>
              )}

              {/* Top Banner Card */}
              <div className="dash-card">
                <div className="dash-card__header" style={{ alignItems: "center" }}>
                  <div>
                    <h2 className="dash-card__title">
                      <Bell size={22} color="var(--coral)" />
                      Notice Board &amp; Announcements
                    </h2>
                    <p className="dash-card__subtitle">
                      Publish circulars for the school website or internal staff across campuses
                    </p>
                  </div>
                  <button
                    type="button"
                    className="dash-btn-coral"
                    onClick={handleOpenCreateNotice}
                  >
                    <Plus size={16} />
                    <span>Post New Notice</span>
                  </button>
                </div>

                {/* Toolbar: Search, Audience filter, Category filter, Branch filter */}
                <div className="dash-notices-toolbar">
                  <div className="dash-notices-search">
                    <Search size={16} className="dash-notices-search-icon" />
                    <input
                      type="text"
                      className="dash-notices-search-input"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Search notices by title, content..."
                      value={noticeSearch}
                      onChange={(e) => setNoticeSearch(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    {/* Audience Filter */}
                    <div className="dash-notices-filter-tabs">
                      {["All", "public", "staff"].map((aud) => (
                        <button
                          key={aud}
                          type="button"
                          className={`dash-notice-tab-btn ${noticeAudienceFilter === aud ? "active" : ""}`}
                          onClick={() => setNoticeAudienceFilter(aud)}
                        >
                          {aud === "All" ? "All Audiences" : aud === "public" ? "Public" : "Staff Only"}
                        </button>
                      ))}
                    </div>

                    {/* Category Filter */}
                    <div className="dash-notices-filter-tabs">
                      {["All", "Admission", "Holiday", "Event", "Trip", "Urgent", "Reminder"].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`dash-notice-tab-btn ${noticeCategoryFilter === cat ? "active" : ""}`}
                          onClick={() => setNoticeCategoryFilter(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Branch Filter */}
                    {canNotices && (
                      <select
                        value={noticeBranchFilter}
                        onChange={(e) => setNoticeBranchFilter(e.target.value)}
                        className="dash-filter-select"
                        style={{ height: "36px", padding: "0 10px", borderRadius: "8px" }}
                      >
                        <option value="All branches">All Branches</option>
                        {c.branches.items.map((b) => (
                          <option key={b.id} value={b.id}>{b.displayLabel}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Notices List */}
                <div className="dash-notices-list">
                  {allNotices
                    .filter((n) => {
                      if (noticeAudienceFilter !== "All" && n.audience !== noticeAudienceFilter) return false;
                      if (noticeCategoryFilter !== "All" && n.category !== noticeCategoryFilter) return false;
                      if (noticeBranchFilter !== "All branches" && n.branch !== "All branches" && n.branch !== noticeBranchFilter) return false;
                      if (noticeSearch.trim()) {
                        const q = noticeSearch.toLowerCase();
                        return (
                          n.title.toLowerCase().includes(q) ||
                          n.content.toLowerCase().includes(q) ||
                          n.category.toLowerCase().includes(q) ||
                          n.branch.toLowerCase().includes(q)
                        );
                      }
                      return true;
                    })
                    .map((notice) => {
                      const { pillClass } = getCategoryBadgeClass(notice.category);
                      return (
                        <div
                          key={notice.id}
                          className={`dash-notice-item-card ${notice.pinned ? "dash-notice-item-card--pinned" : ""}`}
                        >
                          <div className="dash-notice-item-top">
                            <div className="dash-notice-badges">
                              <span className={`notice-pill ${pillClass}`}>{notice.category}</span>
                              <span className={`dash-notice-audience-badge dash-notice-audience-badge--${notice.audience}`}>
                                {notice.audience === "public" ? "Public" : notice.audience === "parents" ? "Parents Only" : "Staff Only"}
                              </span>
                              <span className="dash-notice-meta-item" style={{ fontSize: "12px", color: "#64748b" }}>
                                <MapPin size={12} /> {notice.branch}
                              </span>
                              {notice.pinned && (
                                <span className="cork-pinned-badge">
                                  <Pin size={11} /> Pinned
                                </span>
                              )}
                            </div>

                            <div className="dash-notice-actions">
                              <button
                                type="button"
                                className="dash-notice-btn"
                                onClick={() => handleTogglePin(notice.id)}
                                title={notice.pinned ? "Unpin notice" : "Pin notice to top"}
                              >
                                <Pin size={13} fill={notice.pinned ? "#b45309" : "none"} color="#b45309" />
                                <span>{notice.pinned ? "Unpin" : "Pin"}</span>
                              </button>
                              <button
                                type="button"
                                className="dash-notice-btn"
                                onClick={() => handleOpenEditNotice(notice)}
                                title="Edit Notice"
                              >
                                <Edit2 size={13} />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                className="dash-notice-btn dash-notice-btn--danger"
                                onClick={() => handleDeleteNotice(notice.id, notice.title)}
                                title="Delete Notice"
                              >
                                <Trash2 size={13} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>

                          <h3 className="dash-notice-title">{notice.title}</h3>
                          <p className="dash-notice-body">{notice.content}</p>

                          <div className="dash-notice-item-footer">
                            <div className="dash-notice-meta-left">
                              <span className="dash-notice-meta-item">
                                <Calendar size={13} /> Published: <strong>{formatDateString(notice.publishDate)}</strong>
                              </span>
                              {notice.expiryDate && (
                                <span className="dash-notice-meta-item">
                                  Expires: <strong>{formatDateString(notice.expiryDate)}</strong>
                                </span>
                              )}
                              <span>
                                By: <strong>{notice.authorRole || "Principal"}</strong> ({notice.authorName || "Principal"})
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                  {allNotices.filter((n) => {
                    if (noticeAudienceFilter !== "All" && n.audience !== noticeAudienceFilter) return false;
                    if (noticeCategoryFilter !== "All" && n.category !== noticeCategoryFilter) return false;
                    if (noticeBranchFilter !== "All branches" && n.branch !== "All branches" && n.branch !== noticeBranchFilter) return false;
                    if (noticeSearch.trim()) {
                      const q = noticeSearch.toLowerCase();
                      return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
                    }
                    return true;
                  }).length === 0 && (
                    <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--muted)", fontSize: "14px" }}>
                      No notices match the selected search and filter criteria.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: VIDEOS MANAGEMENT */}
          {activeNav === "videos" && canVideos && (
            <AdminVideosManager onNotify={(msg) => setUserActionMessage(msg)} />
          )}

          {/* VIEW: FEEDBACK MANAGEMENT */}
          {activeNav === "feedback" && canFeedback && (
            <AdminFeedbackManager onNotify={(msg) => setUserActionMessage(msg)} />
          )}

          {/* VIEW: USERS MANAGEMENT (Principal Only) */}
          {activeNav === "users" && canUsers && (() => {
            const adminAccounts = usersList.filter((u) => u.role === "staff" || u.role === "principal");
            const pendingUsers = adminAccounts.filter((u) => u.status === "pending" && !u.rejected);
            const approvedUsers = adminAccounts.filter((u) => u.status === "approved" && !u.rejected);
            const rejectedUsers = adminAccounts.filter((u) => u.rejected || u.status === "rejected");

            return (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {userActionMessage && (
                  <div className="admin-success-toast">
                    <Check size={16} /> {userActionMessage}
                  </div>
                )}

                {/* Filter Tabs */}
                <div className="auth-role-switcher" role="tablist" style={{ maxWidth: "640px", margin: "0" }}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={userTabFilter === "pending"}
                    className={`role-tab ${userTabFilter === "pending" ? "active" : ""}`}
                    onClick={() => setUserTabFilter("pending")}
                  >
                    Pending ({pendingUsers.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={userTabFilter === "approved"}
                    className={`role-tab ${userTabFilter === "approved" ? "active" : ""}`}
                    onClick={() => setUserTabFilter("approved")}
                  >
                    Authorized ({approvedUsers.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={userTabFilter === "rejected"}
                    className={`role-tab ${userTabFilter === "rejected" ? "active" : ""}`}
                    onClick={() => setUserTabFilter("rejected")}
                  >
                    Rejected ({rejectedUsers.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={userTabFilter === "all"}
                    className={`role-tab ${userTabFilter === "all" ? "active" : ""}`}
                    onClick={() => setUserTabFilter("all")}
                  >
                    All ({usersList.length})
                  </button>
                </div>

                {/* Pending Requests Card */}
                {(userTabFilter === "pending" || userTabFilter === "all") && (
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <Users size={20} color="var(--coral)" />
                          Pending Staff Account Requests ({pendingUsers.length})
                        </h2>
                        <p className="dash-card__subtitle">
                          Staff registrations awaiting authorization from the principal
                        </p>
                      </div>
                    </div>

                    {usersLoading ? (
                      <div style={{ textAlign: "center", padding: "24px", color: "var(--muted)" }}>
                        Loading staff requests...
                      </div>
                    ) : pendingUsers.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "24px", color: "var(--muted)", fontSize: "14px" }}>
                        <CheckCircle size={32} color="var(--green)" style={{ margin: "0 auto 8px" }} />
                        <p>All caught up! No pending staff account requests.</p>
                      </div>
                    ) : (
                      <>
                        {/* Desktop Table View */}
                        <div className="dash-table-desktop">
                          <div className="dash-table-wrap">
                            <table className="dash-table">
                              <thead>
                                <tr>
                                  <th>Name</th>
                                  <th>Email</th>
                                  <th>Phone</th>
                                  <th>Assigned Campus</th>
                                  <th>Request Date</th>
                                  <th>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {pendingUsers.map((u) => (
                                  <tr key={u.id}>
                                    <td><strong>{u.name || u.fullName}</strong></td>
                                    <td>{u.email}</td>
                                    <td>+91 {u.phone}</td>
                                    <td>
                                      <span className="dash-branch-pill dash-branch-pill--staff">
                                        <MapPin size={11} /> {u.branch}
                                      </span>
                                    </td>
                                    <td>{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                                    <td>
                                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                        <button
                                          type="button"
                                          className="dash-btn-coral"
                                          style={{ padding: "4px 10px", fontSize: "12px", background: "var(--green)" }}
                                          onClick={() => handleApproveUser(u.id, u.name || u.fullName)}
                                        >
                                          <Check size={13} /> Approve
                                        </button>
                                        <button
                                          type="button"
                                          className="dash-btn-outline"
                                          style={{ padding: "4px 10px", fontSize: "12px", color: "var(--navy)" }}
                                          onClick={() => openAccessModal(u, "approve")}
                                          title="Approve with specific task permissions"
                                        >
                                          <SlidersHorizontal size={13} /> Set Access
                                        </button>
                                        <button
                                          type="button"
                                          className="dash-btn-outline"
                                          style={{ padding: "4px 10px", fontSize: "12px", color: "#dc2626", borderColor: "#fecdd3" }}
                                          onClick={() => handleRejectUser(u.id, u.name || u.fullName)}
                                        >
                                          <X size={13} /> Reject
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Mobile Card Stack View */}
                        <div className="dash-card-stack">
                          {pendingUsers.map((u) => (
                            <div key={u.id} className="dash-stack-item">
                              <div className="dash-stack-header">
                                <div>
                                  <strong style={{ fontSize: "15px", color: "var(--navy)" }}>{u.name || u.fullName}</strong>
                                  <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>
                                    Requested: {new Date(u.createdAt).toLocaleDateString("en-IN")}
                                  </div>
                                </div>
                                <span className="dash-pill dash-pill--review">Pending</span>
                              </div>

                              <div className="dash-stack-body">
                                <div><strong>Campus:</strong> {u.branch}</div>
                                <div><strong>Email:</strong> {u.email}</div>
                                <div>
                                  <strong>Phone:</strong>{" "}
                                  <a href={`tel:+91${u.phone}`} style={{ color: "var(--navy)", fontWeight: 700, textDecoration: "none" }}>
                                    +91 {u.phone}
                                  </a>
                                </div>
                              </div>

                              <div style={{ display: "flex", gap: "8px", marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #f1f5f9", flexWrap: "wrap" }}>
                                <button
                                  type="button"
                                  className="dash-btn-coral"
                                  style={{ flex: 1, padding: "8px 12px", fontSize: "13px", background: "var(--green)", justifyContent: "center" }}
                                  onClick={() => handleApproveUser(u.id, u.name || u.fullName)}
                                >
                                  <Check size={14} /> Approve
                                </button>
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ flex: 1, padding: "8px 12px", fontSize: "13px", color: "var(--navy)", justifyContent: "center" }}
                                  onClick={() => openAccessModal(u, "approve")}
                                >
                                  <SlidersHorizontal size={14} /> Set Access
                                </button>
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ flex: 1, padding: "8px 12px", fontSize: "13px", color: "#dc2626", borderColor: "#fecdd3", justifyContent: "center" }}
                                  onClick={() => handleRejectUser(u.id, u.name || u.fullName)}
                                >
                                  <X size={14} /> Reject
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Approved Accounts Card */}
                {(userTabFilter === "approved" || userTabFilter === "all") && (
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <CheckCircle size={20} color="var(--green)" />
                          Authorized User Accounts ({approvedUsers.length})
                        </h2>
                        <p className="dash-card__subtitle">
                          Active accounts with portal access
                        </p>
                      </div>
                    </div>

                    {/* Desktop Table View */}
                    <div className="dash-table-desktop">
                      <div className="dash-table-wrap">
                        <table className="dash-table">
                          <thead>
                            <tr>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Role</th>
                              <th>Branch Authorization</th>
                              <th>Task Permissions</th>
                              <th>Phone</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {approvedUsers.map((u) => {
                              const permLabels = getEnabledPermissionLabels(u.permissions);
                              const isSelf = u.id === currentUser.id;
                              return (
                                <tr key={u.id}>
                                  <td><strong>{u.name || u.fullName}</strong></td>
                                  <td>{u.email}</td>
                                  <td>
                                    <span className={`role-badge role-badge--${u.role}`}>
                                      {u.role === "principal" ? "Principal (Admin)" : "Staff Member"}
                                    </span>
                                  </td>
                                  <td>
                                    {u.role === "principal" ? (
                                      <span className="dash-branch-pill dash-branch-pill--principal">All Campuses</span>
                                    ) : (
                                      <span className="dash-branch-pill dash-branch-pill--staff">
                                        <MapPin size={11} /> {u.branch}
                                      </span>
                                    )}
                                  </td>
                                  <td>
                                    {u.role === "principal" ? (
                                      <span className="dash-perm-pill dash-perm-pill--full">
                                        <Shield size={11} /> Full Access (All Tasks + Users)
                                      </span>
                                    ) : permLabels.length === 0 ? (
                                      <span className="dash-perm-pill dash-perm-pill--none">No tasks assigned</span>
                                    ) : (
                                      <div className="dash-perm-list">
                                        {permLabels.map((lbl) => (
                                          <span key={lbl} className="dash-perm-pill">{lbl}</span>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td>+91 {u.phone}</td>
                                  <td>
                                    {isSelf ? (
                                      <span className="dash-perm-pill dash-perm-pill--self">
                                        <Lock size={11} /> Current Principal
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        className="dash-btn-outline"
                                        style={{ padding: "4px 10px", fontSize: "12px", color: "var(--navy)" }}
                                        onClick={() => openAccessModal(u, "edit")}
                                      >
                                        <SlidersHorizontal size={13} />
                                        <span>{u.role === "principal" ? "Manage Role" : "Manage Access"}</span>
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Mobile Card Stack View */}
                    <div className="dash-card-stack">
                      {approvedUsers.map((u) => {
                        const permLabels = getEnabledPermissionLabels(u.permissions);
                        const isSelf = u.id === currentUser.id;
                        return (
                          <div key={u.id} className="dash-stack-item">
                            <div className="dash-stack-header">
                              <div>
                                <strong style={{ fontSize: "15px", color: "var(--navy)" }}>{u.name || u.fullName}</strong>
                                <div style={{ marginTop: "4px" }}>
                                  <span className={`role-badge role-badge--${u.role}`}>
                                    {u.role === "principal" ? "Principal (Admin)" : "Staff Member"}
                                  </span>
                                </div>
                              </div>
                              <span className="dash-pill dash-pill--admitted">Active</span>
                            </div>

                            <div className="dash-stack-body">
                              <div>
                                <strong>Campus:</strong>{" "}
                                {u.role === "principal" ? (
                                  <span className="dash-branch-pill dash-branch-pill--principal" style={{ marginLeft: "4px" }}>All Campuses</span>
                                ) : (
                                  <span className="dash-branch-pill dash-branch-pill--staff" style={{ marginLeft: "4px" }}>
                                    <MapPin size={11} /> {u.branch}
                                  </span>
                                )}
                              </div>
                              <div>
                                <strong>Tasks:</strong>{" "}
                                <div className="dash-perm-list" style={{ marginTop: "4px" }}>
                                  {u.role === "principal" ? (
                                    <span className="dash-perm-pill dash-perm-pill--full">
                                      <Shield size={11} /> Full Access (All Tasks + Users)
                                    </span>
                                  ) : permLabels.length === 0 ? (
                                    <span className="dash-perm-pill dash-perm-pill--none">No tasks assigned</span>
                                  ) : (
                                    permLabels.map((lbl) => (
                                      <span key={lbl} className="dash-perm-pill">{lbl}</span>
                                    ))
                                  )}
                                </div>
                              </div>
                              <div><strong>Email:</strong> {u.email}</div>
                              <div>
                                <strong>Phone:</strong>{" "}
                                <a href={`tel:+91${u.phone}`} style={{ color: "var(--navy)", fontWeight: 700, textDecoration: "none" }}>
                                  +91 {u.phone}
                                </a>
                              </div>
                            </div>

                            <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #f1f5f9" }}>
                              {isSelf ? (
                                <span className="dash-perm-pill dash-perm-pill--self">
                                  <Lock size={11} /> Current Principal (Self-demotion disabled)
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ width: "100%", padding: "8px 12px", fontSize: "13px", justifyContent: "center" }}
                                  onClick={() => openAccessModal(u, "edit")}
                                >
                                  <SlidersHorizontal size={14} />
                                  <span>{u.role === "principal" ? "Manage Role" : "Manage Task Access"}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Rejected Accounts Card (Principal can Restore) */}
                {(userTabFilter === "rejected" || userTabFilter === "all") && (
                  <div className="dash-card">
                    <div className="dash-card__header">
                      <div>
                        <h2 className="dash-card__title">
                          <AlertCircle size={20} color="#dc2626" />
                          Rejected User Accounts ({rejectedUsers.length})
                        </h2>
                        <p className="dash-card__subtitle">
                          Accounts declined portal access (can be restored to pending review)
                        </p>
                      </div>
                    </div>

                    {rejectedUsers.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "24px", color: "var(--muted)", fontSize: "14px" }}>
                        <p>No rejected accounts.</p>
                      </div>
                    ) : (
                      <>
                        {/* Desktop Table View */}
                        <div className="dash-table-desktop">
                          <div className="dash-table-wrap">
                            <table className="dash-table">
                              <thead>
                                <tr>
                                  <th>Name</th>
                                  <th>Email</th>
                                  <th>Phone</th>
                                  <th>Campus</th>
                                  <th>Status</th>
                                  <th>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {rejectedUsers.map((u) => (
                                  <tr key={u.id}>
                                    <td><strong>{u.name || u.fullName}</strong></td>
                                    <td>{u.email}</td>
                                    <td>+91 {u.phone}</td>
                                    <td>
                                      <span className="dash-branch-pill dash-branch-pill--staff">
                                        <MapPin size={11} /> {u.branch}
                                      </span>
                                    </td>
                                    <td>
                                      <span className="dash-pill dash-pill--not-interested">Rejected</span>
                                    </td>
                                    <td>
                                      <button
                                        type="button"
                                        className="dash-btn-outline"
                                        style={{ padding: "4px 10px", fontSize: "12px", color: "var(--navy)" }}
                                        onClick={() => handleRestoreUser(u.id, u.name || u.fullName)}
                                      >
                                        <RotateCcw size={13} /> Restore
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Mobile Card Stack View */}
                        <div className="dash-card-stack">
                          {rejectedUsers.map((u) => (
                            <div key={u.id} className="dash-stack-item">
                              <div className="dash-stack-header">
                                <div>
                                  <strong style={{ fontSize: "15px", color: "var(--navy)" }}>{u.name || u.fullName}</strong>
                                </div>
                                <span className="dash-pill dash-pill--not-interested">Rejected</span>
                              </div>

                              <div className="dash-stack-body">
                                <div><strong>Campus:</strong> {u.branch}</div>
                                <div><strong>Email:</strong> {u.email}</div>
                                <div>
                                  <strong>Phone:</strong>{" "}
                                  <a href={`tel:+91${u.phone}`} style={{ color: "var(--navy)", fontWeight: 700, textDecoration: "none" }}>
                                    +91 {u.phone}
                                  </a>
                                </div>
                              </div>

                              <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #f1f5f9" }}>
                                <button
                                  type="button"
                                  className="dash-btn-outline"
                                  style={{ width: "100%", padding: "8px 12px", fontSize: "13px", justifyContent: "center" }}
                                  onClick={() => handleRestoreUser(u.id, u.name || u.fullName)}
                                >
                                  <RotateCcw size={14} /> Restore Account
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </main>
      </div>

      {/* Detail Drawer Modal (Preserved with Modernized Styling) */}
      {selectedSub && (
        <div className="admin-drawer-backdrop" onClick={() => setSelectedSub(null)}>
          <div className="admin-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer__header">
              <div>
                <span className={`admin-type-badge admin-type-badge--${selectedSub.type}`}>
                  {selectedSub.type === "application" ? "Admission Application" : "Enquiry"}
                </span>
                <h2>{selectedSub.referenceNo}</h2>
              </div>
              <button
                type="button"
                className="admin-drawer__close"
                onClick={() => setSelectedSub(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-drawer__body">
              {/* Quick Actions (Call / WhatsApp) */}
              <div className="admin-drawer-contact-bar">
                <div>
                  <small style={{ color: "var(--muted)", display: "block" }}>Applicant Contact</small>
                  <strong>+91 {selectedSub.contactNumber || selectedSub.phone}</strong>
                  {selectedSub.email && (
                    <div style={{ marginTop: "4px", fontSize: "13px" }}>
                      <small style={{ color: "var(--muted)", display: "block" }}>Email</small>
                      <a
                        href={`mailto:${selectedSub.email}?subject=Re: Enquiry ${selectedSub.referenceNo} - Genius Champ's Pre-School`}
                        style={{ color: "var(--navy)", fontWeight: 700, textDecoration: "underline" }}
                      >
                        {selectedSub.email}
                      </a>
                    </div>
                  )}
                </div>
                <div className="admin-drawer-contact-buttons">
                  <a
                    href={formatTelLink(selectedSub.contactNumber || selectedSub.phone || "")}
                    className="button button--secondary button--sm"
                    aria-label={`Call parent +91 ${selectedSub.contactNumber || selectedSub.phone}`}
                  >
                    <Phone size={16} /> Call Parent
                  </a>
                  <a
                    href={formatApplicantWhatsAppLink(selectedSub.contactNumber || selectedSub.phone || "", selectedSub.referenceNo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button button--whatsapp button--sm"
                    aria-label={`WhatsApp parent +91 ${selectedSub.contactNumber || selectedSub.phone}`}
                  >
                    <WhatsAppIcon size={18} color="#ffffff" /> WhatsApp
                  </a>
                  {selectedSub.email && (
                    <a
                      href={`mailto:${selectedSub.email}?subject=Re: Enquiry ${selectedSub.referenceNo} - Genius Champ's Pre-School`}
                      className="button button--secondary button--sm"
                      aria-label={`Email parent ${selectedSub.email}`}
                    >
                      <Mail size={16} /> Reply by Email
                    </a>
                  )}
                  {selectedSub.type === "application" && (
                    <button
                      type="button"
                      onClick={() => handlePrint(selectedSub)}
                      className="button button--outline button--sm"
                    >
                      <Printer size={14} /> Print Form
                    </button>
                  )}
                </div>
              </div>

              {/* Status Update & Staff Note */}
              <div className="admin-drawer-field-card">
                <h3>Admin Tracking &amp; Status</h3>
                <div className="admin-drawer-form-row">
                  <label>
                    <span>Status</span>
                    <select
                      value={editingStatus}
                      onChange={(e) => setEditingStatus(e.target.value as any)}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Visit scheduled">Visit scheduled</option>
                      <option value="Admitted">Admitted</option>
                      <option value="Not interested">Not interested</option>
                    </select>
                  </label>

                  <label>
                    <span>Scheduled Follow-up Date</span>
                    <input
                      type="date"
                      value={editingFollowUp}
                      onChange={(e) => setEditingFollowUp(e.target.value)}
                    />
                  </label>
                </div>

                <label style={{ display: "block", marginTop: "12px" }}>
                  <span>Staff Notes / Parent Interaction History</span>
                  <textarea
                    rows={3}
                    placeholder="e.g. Called mother. Scheduled campus tour for Tuesday 11 AM..."
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                  />
                </label>

                <div className="admin-drawer-save-actions">
                  <button
                    type="button"
                    onClick={handleSaveDetail}
                    className="button button--primary button--sm"
                  >
                    Save Changes
                  </button>
                  {saveSuccess && (
                    <span className="admin-save-msg">
                      <Check size={14} /> Changes Saved
                    </span>
                  )}
                </div>
              </div>

              {/* Application Details */}
              <div className="admin-drawer-details">
                <h3>Form Submission Details</h3>
                <div className="admin-detail-grid">
                  <div>
                    <label>Submission Date</label>
                    <p>{new Date(selectedSub.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <label>Preferred Branch</label>
                    <p>{selectedSub.preferredBranch || selectedSub.branch || "—"}</p>
                  </div>
                  <div>
                    <label>Class Applied / Age</label>
                    <p>{selectedSub.appliedClass || selectedSub.age || "—"}</p>
                  </div>
                  <div>
                    <label>Gender</label>
                    <p>{selectedSub.gender || "—"}</p>
                  </div>
                  <div>
                    <label>Date of Birth</label>
                    <p>{selectedSub.dateOfBirth || "—"}</p>
                  </div>
                  <div>
                    <label>Mother Name</label>
                    <p>{selectedSub.motherName || "—"}</p>
                  </div>
                  <div>
                    <label>Father Name</label>
                    <p>{selectedSub.fatherName || "—"}</p>
                  </div>
                  <div>
                    <label>Candidate Full Name</label>
                    <p>{selectedSub.name || `${selectedSub.firstName || ""} ${selectedSub.surname || ""}`}</p>
                  </div>
                  {selectedSub.email && (
                    <div>
                      <label>Parent Email</label>
                      <p>
                        <a href={`mailto:${selectedSub.email}`} style={{ color: "var(--navy)", textDecoration: "underline" }}>
                          {selectedSub.email}
                        </a>
                      </p>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: "14px", padding: "10px 14px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", fontSize: "12.5px", color: "#166534" }}>
                  <strong>Consent given:</strong> yes, policy version {selectedSub.consentVersion || POLICY_LAST_UPDATED}
                </div>

                {selectedSub.addressLine1 && (
                  <div style={{ marginTop: "14px" }}>
                    <label>Residential Address</label>
                    <p>
                      {selectedSub.addressLine1}
                      {selectedSub.addressLine2 ? `, ${selectedSub.addressLine2}` : ""}
                    </p>
                  </div>
                )}

                {selectedSub.message && (
                  <div style={{ marginTop: "14px" }}>
                    <label>Enquiry Message</label>
                    <p>{selectedSub.message}</p>
                  </div>
                )}

                {selectedSub.type === "application" && (
                  <div style={{ marginTop: "16px", padding: "14px", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <label style={{ fontWeight: 700, display: "block", marginBottom: "8px", color: "var(--navy)" }}>
                      Required Documents Checklist
                    </label>
                    <div style={{ fontSize: "13px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                        <span>5 Passport size photos:</span>
                        {selectedSub.documentsChecked?.photos ? (
                          <span className="dash-pill dash-pill--active" style={{ fontSize: "11px", padding: "2px 8px" }}>
                            Ticked by parent (not verified)
                          </span>
                        ) : (
                          <span style={{ color: "#64748b", fontSize: "12px" }}>Not ticked</span>
                        )}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                        <span>Birth certificate (photocopy):</span>
                        {selectedSub.documentsChecked?.birthCert ? (
                          <span className="dash-pill dash-pill--active" style={{ fontSize: "11px", padding: "2px 8px" }}>
                            Ticked by parent (not verified)
                          </span>
                        ) : (
                          <span style={{ color: "#64748b", fontSize: "12px" }}>Not ticked</span>
                        )}
                      </div>
                      <small style={{ color: "#64748b", display: "block", marginTop: "6px" }}>
                        Staff confirm papers in person and record verification in Notes.
                      </small>
                    </div>
                  </div>
                )}
              </div>

              {/* Danger Zone: Delete Record (Principal Only) */}
              {isPrincipal && (
                <div className="admin-drawer-danger">
                  <div>
                    <strong>Delete this record</strong>
                    <p>Permanently remove this submission from the system.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(
                        selectedSub.collection,
                        selectedSub.id,
                        selectedSub.name || selectedSub.firstName || selectedSub.referenceNo
                      )
                    }
                    className="button button--outline button--sm"
                    style={{ color: "#dc2626", borderColor: "#fca5a5" }}
                  >
                    <Trash2 size={13} style={{ display: "inline", marginRight: "4px" }} />
                    Delete Record
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Create / Edit Notice Modal */}
      {isNoticeModalOpen && (
        <div
          className="notice-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsNoticeModalOpen(false);
          }}
        >
          <div className="notice-modal-card" style={{ maxWidth: "680px" }}>
            <div className="notice-modal-header">
              <h3 style={{ margin: 0, fontFamily: "var(--heading)", fontSize: "20px", color: "var(--navy)" }}>
                {editingNotice ? "Edit Notice" : "Post New Notice"}
              </h3>
              <button
                type="button"
                className="notice-modal-close"
                onClick={() => setIsNoticeModalOpen(false)}
                aria-label="Close notice modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveNotice}>
              <div className="notice-modal-body" style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "26px" }}>
                <div className="dash-field-group">
                  <label className="dash-field-label">Notice Title *</label>
                  <input
                    type="text"
                    required
                    className="dash-field-input"
                    placeholder="e.g. Annual School Picnic & Zoo Visit"
                    value={noticeFormTitle}
                    onChange={(e) => setNoticeFormTitle(e.target.value)}
                  />
                </div>

                <div className="dash-form-grid">
                  <div className="dash-field-group">
                    <label className="dash-field-label">Category *</label>
                    <select
                      className="dash-field-input"
                      value={noticeFormCategory}
                      onChange={(e) => setNoticeFormCategory(e.target.value as NoticeCategory)}
                    >
                      <option value="Admission">Admission</option>
                      <option value="Holiday">Holiday</option>
                      <option value="Event">Event</option>
                      <option value="Trip">Trip</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Reminder">Reminder</option>
                    </select>
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Audience *</label>
                    <select
                      className="dash-field-input"
                      value={noticeFormAudience}
                      onChange={(e) => setNoticeFormAudience(e.target.value as NoticeAudience)}
                    >
                      <option value="public">Public (Website Notice Board)</option>
                      <option value="staff">Staff Only (Admin Dashboard)</option>
                    </select>
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Target Campus / Branch *</label>
                    <select
                      className="dash-field-input"
                      value={noticeFormBranch}
                      onChange={(e) => setNoticeFormBranch(e.target.value as NoticeBranch)}
                      disabled={!canNotices}
                    >
                      <option value="All branches">All Branches</option>
                      {c.branches.items.map((b) => (
                        <option key={b.id} value={b.id}>{b.displayLabel}</option>
                      ))}
                    </select>
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Publish Date *</label>
                    <input
                      type="date"
                      required
                      className="dash-field-input"
                      value={noticeFormPublishDate}
                      onChange={(e) => setNoticeFormPublishDate(e.target.value)}
                    />
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Expiry Date (Optional)</label>
                    <input
                      type="date"
                      className="dash-field-input"
                      value={noticeFormExpiryDate}
                      onChange={(e) => setNoticeFormExpiryDate(e.target.value)}
                    />
                  </div>

                  <div className="dash-field-group" style={{ justifyContent: "flex-end" }}>
                    <label className="dash-pin-card">
                      <input
                        type="checkbox"
                        checked={noticeFormPinned}
                        onChange={(e) => setNoticeFormPinned(e.target.checked)}
                      />
                      <Pin size={15} color="#c2410c" />
                      <span>Pin to Top of Notice Board</span>
                    </label>
                  </div>
                </div>

                <div className="dash-field-group">
                  <label className="dash-field-label">Notice Details &amp; Circular Content *</label>
                  <textarea
                    required
                    rows={5}
                    className="dash-field-input"
                    placeholder="Provide full circular details, timings, instructions for parents/students..."
                    value={noticeFormContent}
                    onChange={(e) => setNoticeFormContent(e.target.value)}
                  />
                </div>
              </div>

              <div className="notice-modal-footer">
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setIsNoticeModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button--primary"
                >
                  {editingNotice ? "Save Changes" : "Publish Notice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Staff Task Access & Role Modal (Principal Only) */}
      {accessModalUser && isPrincipal && (
        <div
          className="notice-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !accessSaving) setAccessModalUser(null);
          }}
        >
          <div className="notice-modal-card" style={{ maxWidth: "600px" }}>
            <div className="notice-modal-header">
              <div>
                <h3 style={{ margin: 0, fontFamily: "var(--heading)", fontSize: "20px", color: "var(--navy)" }}>
                  {accessModalMode === "approve"
                    ? "Approve Staff & Set Task Access"
                    : "Manage User Role & Task Permissions"}
                </h3>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "var(--muted)" }}>
                  {accessModalUser.name || accessModalUser.fullName} • {accessModalUser.email}
                </p>
              </div>
              <button
                type="button"
                className="notice-modal-close"
                onClick={() => !accessSaving && setAccessModalUser(null)}
                aria-label="Close access modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAccessModal}>
              <div className="notice-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "24px" }}>
                {accessError && (
                  <div style={{ padding: "10px 14px", borderRadius: "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "13px", fontWeight: 600 }}>
                    {accessError}
                  </div>
                )}

                {accessModalMode === "edit" && accessModalUser.id !== currentUser.id && (
                  <div className="dash-form-grid">
                    <div className="dash-field-group">
                      <label className="dash-field-label">Account Role</label>
                      <select
                        className="dash-field-input"
                        value={draftRole}
                        onChange={(e) => setDraftRole(e.target.value as "staff" | "principal")}
                      >
                        <option value="staff">Staff (Task-Based Access)</option>
                        <option value="principal">Principal (Full Admin Access)</option>
                      </select>
                    </div>

                    {draftRole === "staff" && (
                      <div className="dash-field-group">
                        <label className="dash-field-label">Assigned Campus (Apps &amp; Enquiries)</label>
                        <select
                          className="dash-field-input"
                          value={draftBranch}
                          onChange={(e) => setDraftBranch(e.target.value as "Bharti Vidyapeeth" | "Ambegaon")}
                        >
                          <option value="Bharti Vidyapeeth">Bharti Vidyapeeth</option>
                          <option value="Ambegaon">Ambegaon</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {draftRole === "principal" ? (
                  <div style={{ padding: "14px 16px", borderRadius: "12px", background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", fontSize: "13.5px", lineHeight: 1.5 }}>
                    <strong style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                      <Shield size={16} /> Full Principal Authority
                    </strong>
                    Principals have full school-wide access across all campuses, including Applications, Enquiries, Notices, Videos, Feedback, record deletions, and Staff User Management.
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <span className="dash-field-label">Quick Presets</span>
                      <div className="dash-perm-presets">
                        <button
                          type="button"
                          className="dash-perm-preset-btn"
                          onClick={() =>
                            setDraftPermissions({ ...EMPTY_PERMISSIONS, notices: true })
                          }
                        >
                          Notices Only
                        </button>
                        <button
                          type="button"
                          className="dash-perm-preset-btn"
                          onClick={() => setDraftPermissions({ ...DEFAULT_STAFF_PERMISSIONS })}
                        >
                          Apps &amp; Enquiries
                        </button>
                        <button
                          type="button"
                          className="dash-perm-preset-btn"
                          onClick={() => setDraftPermissions({ ...ALL_PRINCIPAL_PERMISSIONS })}
                        >
                          All 5 Staff Tasks
                        </button>
                        <button
                          type="button"
                          className="dash-perm-preset-btn"
                          onClick={() => setDraftPermissions({ ...EMPTY_PERMISSIONS })}
                        >
                          Clear All
                        </button>
                      </div>
                    </div>

                    <div className="dash-perm-checklist">
                      {STAFF_PERMISSIONS_META.map((meta) => {
                        const checked = draftPermissions[meta.key] === true;
                        const isWide = meta.scopeLabel === "School-wide";
                        return (
                          <label
                            key={meta.key}
                            className={`dash-perm-item ${checked ? "dash-perm-item--active" : ""}`}
                          >
                            <div className="dash-perm-item__main">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleDraftPermission(meta.key)}
                              />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--navy)" }}>
                                  {meta.label}
                                </div>
                                <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>
                                  {meta.description}
                                </div>
                              </div>
                            </div>
                            <span className={`dash-perm-scope ${isWide ? "dash-perm-scope--wide" : ""}`}>
                              {meta.scopeLabel}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div className="notice-modal-footer" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                <div>
                  {accessModalMode === "edit" && accessModalUser.id !== currentUser.id && (
                    <button
                      type="button"
                      className="dash-btn-outline"
                      style={{ color: "#dc2626", borderColor: "#fecdd3" }}
                      disabled={accessSaving}
                      onClick={() =>
                        handleRejectUser(
                          accessModalUser.id,
                          accessModalUser.name || accessModalUser.fullName
                        )
                      }
                    >
                      <X size={14} /> Revoke Access
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="button"
                    className="button button--secondary"
                    disabled={accessSaving}
                    onClick={() => setAccessModalUser(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="button button--primary"
                    disabled={accessSaving}
                  >
                    {accessSaving
                      ? "Saving..."
                      : accessModalMode === "approve"
                      ? "Approve & Save Access"
                      : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
