import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  Plus,
  Search,
  Star,
  Pin,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  AlertTriangle,
  User,
  MessageSquare,
  GraduationCap,
  MapPin,
  Calendar,
  Image as ImageIcon,
  Download,
} from "lucide-react";
import {
  ParentFeedbackItem,
  FeedbackDisplayStyle,
  FeedbackStatus,
  listFeedback,
  addFeedback,
  updateFeedback,
  removeFeedback,
  reorderFeedback,
  formatDisplayName,
  subscribeToFeedbackUpdates,
  importStarterTestimonials,
} from "../../services/feedbackService";
import { uploadToCloudinary, validateImageFile } from "../../services/cloudinaryService";

interface Props {
  onNotify?: (msg: string) => void;
}

const BRANCHES = ["All Branches", "Bharti Vidyapeeth", "Ambegaon"];
const CLASSES = ["Play Group", "Nursery", "Junior KG", "Senior KG", "Alumni"];

export function AdminFeedbackManager({ onNotify }: Props) {
  const [feedbackList, setFeedbackList] = useState<ParentFeedbackItem[]>([]);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All Branches");
  const [statusFilter, setStatusFilter] = useState<"All" | "Published" | "Hidden">("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ParentFeedbackItem | null>(null);

  // Form State
  const [parentName, setParentName] = useState("");
  const [displayStyle, setDisplayStyle] = useState<FeedbackDisplayStyle>("First name + initial");
  const [childClass, setChildClass] = useState("Nursery");
  const [customClass, setCustomClass] = useState("");
  const [branch, setBranch] = useState("Bharti Vidyapeeth");
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const photoAbortRef = useRef<AbortController | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [status, setStatus] = useState<FeedbackStatus>("Published");
  const [pinned, setPinned] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Delete Confirmation
  const [deleteTarget, setDeleteTarget] = useState<ParentFeedbackItem | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (onNotify) onNotify(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleImportStarter = async () => {
    setIsImporting(true);
    try {
      const res = await importStarterTestimonials();
      showToast(res.message);
      await loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to import starter testimonials.");
    } finally {
      setIsImporting(false);
    }
  };

  const loadData = async () => {
    try {
      const items = await listFeedback({
        branch: branchFilter,
        search,
      });
      setFeedbackList(items);
    } catch (err: any) {
      console.error("Failed to load parent feedback:", err);
    }
  };

  useEffect(() => {
    loadData();
    return subscribeToFeedbackUpdates(loadData);
  }, [branchFilter, search]);

  const clearPendingPhoto = () => {
    setPendingPhotoFile(null);
    setPhotoPreviewUrl((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return "";
    });
  };

  useEffect(() => {
    return () => {
      photoAbortRef.current?.abort();
      setPhotoPreviewUrl((prev) => {
        if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
        return "";
      });
    };
  }, []);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setParentName("");
    setDisplayStyle("First name + initial");
    setChildClass("Nursery");
    setCustomClass("");
    setBranch("Bharti Vidyapeeth");
    setRating(5);
    setFeedbackText("");
    setPhotoUrl("");
    clearPendingPhoto();
    setPhotoError("");
    setDate(new Date().toISOString().split("T")[0]);
    setStatus("Published");
    setPinned(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ParentFeedbackItem) => {
    setEditingItem(item);
    setParentName(item.displayName || item.parentName || "");
    setDisplayStyle(item.displayStyle);
    const targetClass = item.classLabel || item.childClass || "Nursery";
    if (CLASSES.includes(targetClass)) {
      setChildClass(targetClass);
      setCustomClass("");
    } else {
      setChildClass("__custom__");
      setCustomClass(targetClass);
    }
    setBranch(item.branch);
    setRating(item.rating);
    setFeedbackText(item.text || item.feedbackText || "");
    setPhotoUrl(item.photoUrl || "");
    clearPendingPhoto();
    setPhotoError("");
    setDate(item.date);
    setStatus(item.status);
    setPinned(item.pinned);
    setIsModalOpen(true);
  };

  const handlePhotoUpload = (file: File) => {
    setPhotoError("");
    const check = validateImageFile(file);
    if (!check.valid) {
      setPhotoError(check.error || "Please upload a valid JPEG, PNG, or WebP image (max 5 MB).");
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPendingPhotoFile(file);
    setPhotoPreviewUrl((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return previewUrl;
    });
  };

  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!parentName.trim()) {
      alert("Please provide the parent or guardian name.");
      return;
    }

    if (!feedbackText.trim()) {
      alert("Please provide the testimonial / feedback text.");
      return;
    }

    let finalPhotoUrl = photoUrl;
    if (pendingPhotoFile) {
      const check = validateImageFile(pendingPhotoFile);
      if (!check.valid) {
        setPhotoError(check.error || "Invalid image file.");
        return;
      }

      setIsUploadingPhoto(true);
      setPhotoError("");
      const controller = new AbortController();
      photoAbortRef.current = controller;

      const cloudRes = await uploadToCloudinary(pendingPhotoFile, {
        resourceType: "image",
        signal: controller.signal,
      });

      setIsUploadingPhoto(false);

      if (!cloudRes.ok) {
        setPhotoError(cloudRes.error || "Failed to upload photo to Cloudinary.");
        return;
      }

      finalPhotoUrl = cloudRes.secureUrl;
      setPhotoUrl(finalPhotoUrl);
      clearPendingPhoto();
    }

    if (finalPhotoUrl && finalPhotoUrl.startsWith("data:")) {
      const isUnchangedLegacy = Boolean(editingItem && editingItem.photoUrl === finalPhotoUrl);
      if (!isUnchangedLegacy) {
        setPhotoError("Inline Base64 photos are not permitted. Please upload a valid image file.");
        return;
      }
    }

    const finalClass = childClass === "__custom__" ? customClass.trim() : childClass;

    const payload: Record<string, any> = {
      displayName: parentName.trim(),
      parentName: parentName.trim(),
      displayStyle,
      classLabel: finalClass || undefined,
      branch,
      rating,
      text: feedbackText.trim().substring(0, 300),
      feedbackText: feedbackText.trim().substring(0, 300),
      date,
      status,
      pinned,
    };

    if (editingItem) {
      if (finalPhotoUrl !== (editingItem.photoUrl || "")) {
        payload.photoUrl = finalPhotoUrl;
      }
    } else if (finalPhotoUrl) {
      payload.photoUrl = finalPhotoUrl;
    }

    try {
      if (editingItem) {
        await updateFeedback(editingItem.id, payload);
        showToast("Feedback updated successfully!");
      } else {
        await addFeedback(payload as any);
        showToast("New parent feedback added!");
      }
      clearPendingPhoto();
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to save feedback.");
    }
  };

  // Toggle Status (Published / Hidden)
  const handleToggleStatus = async (item: ParentFeedbackItem) => {
    const nextStatus = item.status === "Published" ? "Hidden" : "Published";
    await updateFeedback(item.id, { status: nextStatus });
    showToast(`Feedback is now ${nextStatus}.`);
  };

  // Toggle Pinned
  const handleTogglePin = async (item: ParentFeedbackItem) => {
    const next = !item.pinned;
    await updateFeedback(item.id, { pinned: next });
    showToast(next ? "Feedback pinned to top!" : "Feedback unpinned.");
  };

  // Reorder
  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= feedbackList.length) return;

    const reordered = [...feedbackList];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    await reorderFeedback(reordered.map((f) => f.id));
    setFeedbackList(reordered);
    showToast("Feedback order updated.");
  };

  // Delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await removeFeedback(deleteTarget.id);
    setDeleteTarget(null);
    showToast("Feedback removed.");
  };

  const filteredList = feedbackList.filter((item) => {
    if (statusFilter !== "All" && item.status !== statusFilter) return false;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {toastMessage && (
        <div className="admin-success-toast">
          <Check size={16} /> {toastMessage}
        </div>
      )}

      {/* Top Banner Card */}
      <div className="dash-card">
        <div className="dash-card__header" style={{ alignItems: "center" }}>
          <div>
            <h2 className="dash-card__title">
              <Heart size={22} color="var(--coral)" />
              Parent Feedback &amp; Testimonials
            </h2>
            <p className="dash-card__subtitle">
              Manage parent reviews displayed on the website carousel. Record feedback from paper forms, WhatsApp, or visits.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="dash-notice-btn"
              onClick={handleImportStarter}
              disabled={isImporting}
              title="Import starter testimonials from content.ts if Firestore collection is empty"
            >
              <Download size={15} />
              <span>{isImporting ? "Importing..." : "Import starter testimonials"}</span>
            </button>
            <button type="button" className="dash-btn-coral" onClick={handleOpenCreate}>
              <Plus size={16} />
              <span>Add Feedback</span>
            </button>
          </div>
        </div>

        {/* Toolbar: Search, Branch, Status */}
        <div className="dash-notices-toolbar">
          <div className="dash-notices-search">
            <Search size={16} className="dash-notices-search-icon" />
            <input
              type="text"
              className="dash-notices-search-input"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Search feedback by parent name, review text, class..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {/* Branch Filter */}
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="dash-filter-select"
              style={{ height: "36px", padding: "0 10px", borderRadius: "8px" }}
            >
              {BRANCHES.map((b) => (
                <option value={b} key={b}>
                  {b}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <div className="dash-notices-filter-tabs">
              {(["All", "Published", "Hidden"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`dash-notice-tab-btn ${statusFilter === st ? "active" : ""}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feedback List */}
        <div style={{ marginTop: "24px" }}>
          {filteredList.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "36px 20px",
                background: "#f8fafc",
                borderRadius: "16px",
                border: "2px dashed #cbd5e1",
                color: "var(--muted)",
                fontSize: "14px",
              }}
            >
              <MessageSquare size={36} color="var(--muted)" style={{ margin: "0 auto 10px" }} />
              <p style={{ margin: 0 }}>No parent feedback matching the search and filter criteria.</p>
              <button
                type="button"
                className="button button--secondary"
                style={{ marginTop: "14px" }}
                onClick={handleOpenCreate}
              >
                + Add Parent Review
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {filteredList.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    background: "#ffffff",
                    borderRadius: "16px",
                    border: `1.5px solid ${item.pinned ? "#fed7aa" : "#e2e8f0"}`,
                    boxShadow: item.pinned ? "0 4px 16px rgba(234, 88, 12, 0.08)" : "0 2px 8px rgba(0,0,0,0.03)",
                    padding: "20px 22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  {/* Top Row: Stars, Badges & Actions */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      {/* Rating Stars */}
                      <div style={{ display: "flex", gap: "2px", color: "#f59e0b" }}>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            fill={i < item.rating ? "#f59e0b" : "none"}
                            color="#f59e0b"
                          />
                        ))}
                      </div>

                      {/* Status Badge */}
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: "99px",
                          background: item.status === "Published" ? "#dcfce7" : "#f1f5f9",
                          color: item.status === "Published" ? "#15803d" : "#64748b",
                        }}
                      >
                        {item.status}
                      </span>

                      {/* Pinned Badge */}
                      {item.pinned && (
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: "99px",
                            background: "#fff7ed",
                            color: "#c2410c",
                            border: "1px solid #fed7aa",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <Pin size={11} fill="#c2410c" /> Pinned
                        </span>
                      )}

                      {/* Branch & Class */}
                      <span style={{ fontSize: "12px", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <MapPin size={12} /> {item.branch}
                      </span>
                      {(item.classLabel || item.childClass) && (
                        <span style={{ fontSize: "12px", color: "var(--coral)", fontWeight: 700, background: "var(--coral-pale)", padding: "2px 8px", borderRadius: "6px" }}>
                          {item.classLabel || item.childClass}
                        </span>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="dash-notice-btn"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, "up")}
                        title="Move Up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="dash-notice-btn"
                        disabled={idx === filteredList.length - 1}
                        onClick={() => handleMove(idx, "down")}
                        title="Move Down"
                      >
                        <ArrowDown size={13} />
                      </button>

                      <button
                        type="button"
                        className="dash-notice-btn"
                        onClick={() => handleTogglePin(item)}
                        title={item.pinned ? "Unpin feedback" : "Pin to top of carousel"}
                      >
                        <Pin size={13} fill={item.pinned ? "#c2410c" : "none"} color="#c2410c" />
                        <span>{item.pinned ? "Unpin" : "Pin"}</span>
                      </button>

                      <button
                        type="button"
                        className="dash-notice-btn"
                        onClick={() => handleToggleStatus(item)}
                        title={item.status === "Published" ? "Hide from website" : "Publish on website"}
                      >
                        {item.status === "Published" ? <Eye size={13} /> : <EyeOff size={13} />}
                        <span>{item.status === "Published" ? "Live" : "Hidden"}</span>
                      </button>

                      <button
                        type="button"
                        className="dash-notice-btn"
                        onClick={() => handleOpenEdit(item)}
                        title="Edit Feedback"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        className="dash-notice-btn dash-notice-btn--danger"
                        onClick={() => setDeleteTarget(item)}
                        title="Delete Feedback"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Quote Body */}
                  <blockquote
                    style={{
                      margin: "4px 0",
                      fontSize: "15px",
                      fontFamily: "var(--body)",
                      color: "var(--navy)",
                      lineHeight: 1.6,
                      fontStyle: "italic",
                    }}
                  >
                    “{item.text || item.feedbackText}”
                  </blockquote>

                  {/* Footer: Parent Privacy Display + Admin Info */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      paddingTop: "10px",
                      borderTop: "1px dashed #e2e8f0",
                      fontSize: "12.5px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {/* Photo / Avatar */}
                      <div
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          background: "var(--coral-pale)",
                          color: "var(--coral)",
                          display: "grid",
                          placeItems: "center",
                          overflow: "hidden",
                          flexShrink: 0,
                        }}
                      >
                        {item.photoUrl ? (
                          <img
                            src={item.photoUrl}
                            alt={item.displayName || item.parentName}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <User size={16} />
                        )}
                      </div>

                      <div>
                        {/* Public Name */}
                        <strong style={{ fontFamily: "var(--heading)", fontSize: "14px", color: "var(--navy)", display: "block" }}>
                          {item.displayName || formatDisplayName(item.parentName || "", item.displayStyle)}
                        </strong>
                        <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                          Public Name: {item.displayName || formatDisplayName(item.parentName || "", item.displayStyle)} ({item.displayStyle})
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--muted)", fontSize: "12px" }}>
                      <Calendar size={13} /> {item.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ADD / EDIT FEEDBACK MODAL                                            */}
      {/* ==================================================================== */}
      {isModalOpen && (
        <div
          className="notice-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isUploadingPhoto) {
              clearPendingPhoto();
              setIsModalOpen(false);
            }
          }}
        >
          <div className="notice-modal-card" style={{ maxWidth: "620px" }}>
            <div className="notice-modal-header">
              <h3 style={{ margin: 0, fontFamily: "var(--heading)", fontSize: "20px", color: "var(--navy)" }}>
                {editingItem ? "Edit Parent Feedback" : "Add Parent Feedback"}
              </h3>
              <button
                type="button"
                className="notice-modal-close"
                disabled={isUploadingPhoto}
                onClick={() => {
                  if (!isUploadingPhoto) {
                    clearPendingPhoto();
                    setIsModalOpen(false);
                  }
                }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveFeedback}>
              <div className="notice-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "24px" }}>
                {/* Parent Name & Privacy Style */}
                <div className="dash-form-grid">
                  <div className="dash-field-group">
                    <label className="dash-field-label">Parent Full Name *</label>
                    <input
                      type="text"
                      required
                      className="dash-field-input"
                      placeholder="e.g. Priya Sharma"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                    />
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Public Display Style *</label>
                    <select
                      className="dash-field-input"
                      value={displayStyle}
                      onChange={(e) => setDisplayStyle(e.target.value as FeedbackDisplayStyle)}
                    >
                      <option value="First name + initial">First name + initial (e.g. Priya S.)</option>
                      <option value="Initials only">Initials only (e.g. P. S.)</option>
                      <option value="Anonymous">Anonymous (Proud Preschool Parent)</option>
                    </select>
                  </div>
                </div>

                {/* Privacy Preview Banner */}
                <div
                  style={{
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    borderRadius: "10px",
                    padding: "8px 14px",
                    fontSize: "12.5px",
                    color: "#166534",
                  }}
                >
                  Website public signature: <strong>{formatDisplayName(parentName, displayStyle)}</strong>
                </div>

                {/* Class, Branch, Date */}
                <div className="dash-form-grid">
                  <div className="dash-field-group">
                    <label className="dash-field-label">Child's Class (Optional)</label>
                    <select
                      className="dash-field-input"
                      value={childClass}
                      onChange={(e) => setChildClass(e.target.value)}
                    >
                      {CLASSES.map((c) => (
                        <option value={c} key={c}>
                          {c}
                        </option>
                      ))}
                      <option value="__custom__">+ Other / Custom Class</option>
                    </select>
                    {childClass === "__custom__" && (
                      <input
                        type="text"
                        className="dash-field-input"
                        placeholder="e.g. Activity Champ"
                        style={{ marginTop: "6px" }}
                        value={customClass}
                        onChange={(e) => setCustomClass(e.target.value)}
                      />
                    )}
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Campus / Branch *</label>
                    <select
                      className="dash-field-input"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                    >
                      {BRANCHES.map((b) => (
                        <option value={b} key={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Rating (1 to 5 Stars) *</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", height: "44px" }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          style={{
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            padding: "4px",
                          }}
                          aria-label={`${star} Stars`}
                        >
                          <Star
                            size={24}
                            fill={star <= rating ? "#f59e0b" : "none"}
                            color="#f59e0b"
                          />
                        </button>
                      ))}
                      <span style={{ fontSize: "13px", fontWeight: 700, marginLeft: "8px", color: "var(--navy)" }}>
                        {rating} / 5
                      </span>
                    </div>
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Feedback Date *</label>
                    <input
                      type="date"
                      required
                      className="dash-field-input"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Status *</label>
                    <select
                      className="dash-field-input"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as FeedbackStatus)}
                    >
                      <option value="Published">Published (Live on Website)</option>
                      <option value="Hidden">Hidden (Draft / Archive)</option>
                    </select>
                  </div>

                  <div className="dash-field-group" style={{ justifyContent: "flex-end" }}>
                    <label className="dash-pin-card">
                      <input
                        type="checkbox"
                        checked={pinned}
                        onChange={(e) => setPinned(e.target.checked)}
                      />
                      <Pin size={15} color="#c2410c" />
                      <span>Pin to Top of Carousel</span>
                    </label>
                  </div>
                </div>

                {/* Feedback Textarea with Character Counter (Max 300) */}
                <div className="dash-field-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label className="dash-field-label" style={{ margin: 0 }}>
                      Parent Feedback &amp; Testimonial *
                    </label>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: feedbackText.length > 280 ? "#dc2626" : "var(--muted)",
                      }}
                    >
                      {feedbackText.length} / 300
                    </span>
                  </div>
                  <textarea
                    required
                    rows={4}
                    maxLength={300}
                    className="dash-field-input"
                    placeholder="Enter parent's words, review of teachers, atmosphere, or child's progress (max 300 characters)..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                  />
                </div>

                {/* Optional Photo */}
                <div>
                  <label className="dash-field-label">Optional Photo (Default: None)</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        background: "#f1f5f9",
                        border: "1.5px solid #cbd5e1",
                        display: "grid",
                        placeItems: "center",
                        overflow: "hidden",
                      }}
                    >
                      {photoPreviewUrl || photoUrl ? (
                        <img
                          src={photoPreviewUrl || photoUrl}
                          alt="Parent preview"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <User size={22} color="#64748b" />
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <input
                        type="file"
                        ref={photoInputRef}
                        accept="image/jpeg,image/png,image/webp"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handlePhotoUpload(e.target.files[0]);
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="button button--secondary"
                        style={{ padding: "6px 12px", fontSize: "12px" }}
                        disabled={isUploadingPhoto}
                        onClick={() => photoInputRef.current?.click()}
                      >
                        {pendingPhotoFile ? "Change Photo" : "Upload Photo"}
                      </button>
                      {(photoPreviewUrl || photoUrl) && (
                        <button
                          type="button"
                          className="dash-notice-btn dash-notice-btn--danger"
                          disabled={isUploadingPhoto}
                          onClick={() => {
                            if (pendingPhotoFile) {
                              clearPendingPhoto();
                            } else {
                              setPhotoUrl("");
                            }
                            setPhotoError("");
                          }}
                        >
                          {pendingPhotoFile ? "Discard Selected Photo" : "Remove Photo"}
                        </button>
                      )}
                    </div>
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: "11.5px", color: "var(--muted)" }}>
                    Accepted formats: JPEG, PNG, WebP (Max 5 MB). Uploaded securely to Cloudinary.
                  </p>
                  {photoError && (
                    <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <AlertTriangle size={14} /> {photoError}
                    </div>
                  )}
                </div>
              </div>

              <div className="notice-modal-footer">
                <button
                  type="button"
                  className="button button--secondary"
                  disabled={isUploadingPhoto}
                  onClick={() => {
                    clearPendingPhoto();
                    setIsModalOpen(false);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="button button--primary" disabled={isUploadingPhoto}>
                  {isUploadingPhoto ? "Uploading Photo..." : editingItem ? "Save Changes" : "Publish Feedback"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* DELETE CONFIRMATION DIALOG                                           */}
      {/* ==================================================================== */}
      {deleteTarget && (
        <div
          className="notice-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <div className="notice-modal-card" style={{ maxWidth: "460px", padding: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: "#fee2e2",
                  color: "#dc2626",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <AlertTriangle size={22} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontFamily: "var(--heading)", fontSize: "18px", color: "var(--navy)" }}>
                  Delete Feedback?
                </h4>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "var(--muted)" }}>
                  From: <strong>{deleteTarget.parentName}</strong>
                </p>
              </div>
            </div>

            <p style={{ fontSize: "13.5px", color: "#475569", lineHeight: 1.5, margin: "0 0 20px" }}>
              Are you sure you want to delete this parent feedback? It will be permanently removed from the website
              testimonials carousel.
            </p>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" className="button button--secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="button button--primary"
                style={{ background: "#dc2626", borderColor: "#dc2626" }}
                onClick={handleConfirmDelete}
              >
                Yes, Delete Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
