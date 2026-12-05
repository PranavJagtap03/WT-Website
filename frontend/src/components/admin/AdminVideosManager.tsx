import React, { useState, useEffect, useRef } from "react";
import {
  Film,
  Plus,
  Search,
  UploadCloud,
  Link as LinkIcon,
  HardDrive,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  Star,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  AlertTriangle,
  Play,
  RotateCcw,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  MediaVideoItem,
  listVideos,
  addVideo,
  updateVideo,
  removeVideo,
  reorderVideos,
  getStorageEstimate,
  validateVideoFile,
  parseVideoLink,
  extractVideoMeta,
  getHiddenBuiltinIds,
  toggleHideBuiltinMedia,
  subscribeToMediaUpdates,
  MAX_VIDEO_SIZE_MB,
} from "../../services/mediaService";
import { uploadToCloudinary, validateImageFile } from "../../services/cloudinaryService";
import mediaData from "../../data/media.json";
import { VideoPlayer } from "../VideoPlayer";

interface Props {
  onNotify?: (msg: string) => void;
}

const DEFAULT_CATEGORIES = [
  "Festivals & Celebrations",
  "Competitions & Achievements",
  "National Days & Celebrations",
  "Classroom Learning",
  "Playground & Sports",
  "Art & Craft",
  "Field Trips",
  "Parent Interaction",
];

export function AdminVideosManager({ onNotify }: Props) {
  const [videos, setVideos] = useState<MediaVideoItem[]>([]);
  const [hiddenBuiltin, setHiddenBuiltin] = useState<string[]>([]);
  const [storageInfo, setStorageInfo] = useState<{
    usageMB: number;
    quotaMB: number;
    percentUsed: number;
    remainingMB: number;
  } | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState<"All" | "uploaded" | "link" | "builtin">("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Published" | "Draft">("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<MediaVideoItem | null>(null);
  const [activeTab, setActiveTab] = useState<"upload" | "link">("upload");

  // Form State
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Festivals & Celebrations");
  const [customCategory, setCustomCategory] = useState("");
  const [eventDate, setEventDate] = useState(new Date().toISOString().split("T")[0]);
  const [showOnHome, setShowOnHome] = useState(false);
  const [status, setStatus] = useState<"Published" | "Draft">("Published");
  const [confirmedPermission, setConfirmedPermission] = useState(false);

  // Upload Tab State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>("");
  const [pendingThumbFile, setPendingThumbFile] = useState<File | null>(null);
  const [autoThumbBlob, setAutoThumbBlob] = useState<Blob | null>(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState<string>("");
  const [thumbError, setThumbError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);

  // Link Tab State
  const [linkInput, setLinkInput] = useState("");
  const [parsedLink, setParsedLink] = useState<{
    valid: boolean;
    type?: "youtube" | "vimeo" | "mp4" | "webm";
    cleanUrl?: string;
    embedUrl?: string;
    error?: string;
  } | null>(null);

  // Preview / Playback Modal
  const [previewVideo, setPreviewVideo] = useState<{
    title: string;
    source: "uploaded" | "link" | "builtin";
    url: string;
    embedUrl?: string;
    poster?: string;
  } | null>(null);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<MediaVideoItem | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (onNotify) onNotify(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const loadData = async () => {
    try {
      const [vList, hidden, storage] = await Promise.all([
        listVideos(),
        getHiddenBuiltinIds(),
        getStorageEstimate(),
      ]);
      setVideos(vList);
      setHiddenBuiltin(hidden);
      setStorageInfo(storage);
    } catch (err: any) {
      console.error("Failed to load video manager data:", err);
    }
  };

  const clearPendingThumb = () => {
    setPendingThumbFile(null);
    setThumbPreviewUrl((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return "";
    });
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToMediaUpdates(loadData);
    return () => {
      unsub();
      uploadAbortRef.current?.abort();
      setThumbPreviewUrl((prev) => {
        if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
        return "";
      });
    };
  }, []);

  // Category options (merge defaults with any custom ones)
  const allCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...videos.map((v) => v.category).filter(Boolean),
      ...mediaData.map((m) => m.event).filter(Boolean),
    ])
  );

  // Handle open create modal
  const handleOpenCreate = () => {
    setEditingVideo(null);
    setActiveTab("upload");
    setTitle("");
    setCaption("");
    setCategory(DEFAULT_CATEGORIES[0]);
    setCustomCategory("");
    setEventDate(new Date().toISOString().split("T")[0]);
    setShowOnHome(false);
    setStatus("Published");
    setConfirmedPermission(false);
    setSelectedFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    setUploadError("");
    setVideoDuration(0);
    setThumbnailDataUrl("");
    clearPendingThumb();
    setAutoThumbBlob(null);
    setThumbError("");
    setLinkInput("");
    setParsedLink(null);
    setIsModalOpen(true);
  };

  // Handle open edit modal
  const handleOpenEdit = (vid: MediaVideoItem) => {
    setEditingVideo(vid);
    setActiveTab(vid.source === "link" ? "link" : "upload");
    setTitle(vid.title);
    setCaption(vid.caption || "");
    if (DEFAULT_CATEGORIES.includes(vid.category)) {
      setCategory(vid.category);
      setCustomCategory("");
    } else {
      setCategory("__custom__");
      setCustomCategory(vid.category);
    }
    setEventDate(vid.eventDate);
    setShowOnHome(vid.showOnHome);
    setStatus(vid.status);
    setConfirmedPermission(vid.confirmedPermission);
    setSelectedFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    setUploadError("");
    setVideoDuration(vid.duration || 0);
    setThumbnailDataUrl(vid.thumbnailDataUrl || "");
    clearPendingThumb();
    setAutoThumbBlob(null);
    setThumbError("");
    setLinkInput(vid.linkUrl || "");
    if (vid.linkUrl) {
      setParsedLink(parseVideoLink(vid.linkUrl));
    } else {
      setParsedLink(null);
    }
    setIsModalOpen(true);
  };

  // Handle file selection (with validation)
  const handleFileSelect = async (file: File) => {
    setUploadError("");
    setSelectedFile(null);
    setAutoThumbBlob(null);
    setUploadProgress(0);

    const check = await validateVideoFile(file);
    if (!check.valid) {
      setUploadError(check.error || "Invalid file format.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setSelectedFile(file);
    if (!title) {
      const cleanName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      setTitle(cleanName);
    }

    // Extract meta & thumbnail frame (used only for preview + Cloudinary upload on save)
    try {
      const meta = await extractVideoMeta(file);
      setVideoDuration(meta.duration);
      if (meta.thumbnailBlob) {
        setAutoThumbBlob(meta.thumbnailBlob);
      }
      if (!pendingThumbFile && meta.thumbnailDataUrl) {
        setThumbnailDataUrl(meta.thumbnailDataUrl);
      }
    } catch (e: any) {
      console.warn("Could not extract video frame:", e.message);
    }
  };

  // Handle link change
  const handleLinkChange = (url: string) => {
    setLinkInput(url);
    if (!url.trim()) {
      setParsedLink(null);
      setUploadError("");
      return;
    }
    const result = parseVideoLink(url);
    setParsedLink(result);
    if (!result.valid) {
      setUploadError(result.error || "Invalid link.");
    } else {
      setUploadError("");
      if (result.type === "youtube" && result.cleanUrl && !pendingThumbFile) {
        const match = result.cleanUrl.match(/v=([^&]+)/);
        if (match && match[1] && !thumbnailDataUrl) {
          setThumbnailDataUrl(`https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`);
        }
      }
    }
  };

  // Custom thumbnail replacement (validate BEFORE preview/upload; actual upload happens cleanly on save)
  const handleCustomThumbnail = (file: File) => {
    setThumbError("");
    const check = validateImageFile(file);
    if (!check.valid) {
      setThumbError(check.error || "Please select a valid JPEG, PNG, or WebP image (max 5 MB).");
      if (thumbInputRef.current) thumbInputRef.current.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPendingThumbFile(file);
    setAutoThumbBlob(null);
    setThumbPreviewUrl((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return previewUrl;
    });
  };

  const uploadThumbnailIfNeeded = async (
    signal: AbortSignal,
    hasUploadedVideoFile: boolean,
    existingThumbUrl?: string
  ): Promise<{ ok: true; url?: string } | { ok: false; error: string }> => {
    if (pendingThumbFile) {
      const res = await uploadToCloudinary(pendingThumbFile, {
        resourceType: "image",
        signal,
      });
      if (!res.ok) {
        return { ok: false, error: res.error || "Failed to upload custom thumbnail to Cloudinary." };
      }
      return { ok: true, url: res.secureUrl };
    }

    if (hasUploadedVideoFile && autoThumbBlob) {
      const res = await uploadToCloudinary(autoThumbBlob, {
        resourceType: "image",
        signal,
      });
      if (!res.ok) {
        return { ok: false, error: res.error || "Failed to upload video thumbnail to Cloudinary." };
      }
      return { ok: true, url: res.secureUrl };
    }

    if (thumbnailDataUrl && thumbnailDataUrl.startsWith("https://")) {
      return { ok: true, url: thumbnailDataUrl };
    }

    if (existingThumbUrl) {
      return { ok: true, url: existingThumbUrl };
    }

    return { ok: true, url: undefined };
  };

  // Save Video (Create or Update)
  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter a title for the video.");
      return;
    }

    if (!confirmedPermission) {
      alert("Please check the parental permission confirmation before saving.");
      return;
    }

    const finalCategory = category === "__custom__" ? customCategory.trim() : category;
    if (!finalCategory) {
      alert("Please specify a category.");
      return;
    }

    const controller = new AbortController();
    uploadAbortRef.current = controller;

    try {
      if (editingVideo) {
        const updates: Partial<MediaVideoItem> = {
          title: title.trim(),
          caption: caption.trim() || undefined,
          category: finalCategory,
          eventDate,
          showOnHome,
          status,
          confirmedPermission,
        };

        if (activeTab === "link") {
          const linkResult = parsedLink && parsedLink.valid ? parsedLink : parseVideoLink(linkInput);
          if (!linkResult || !linkResult.valid) {
            setUploadError(linkResult?.error || "Please provide a valid YouTube, Vimeo, or https:// (.mp4 / .webm) link.");
            return;
          }

          if (pendingThumbFile) {
            setIsUploading(true);
            setThumbError("");
            setUploadError("");
            const thumbOutcome = await uploadThumbnailIfNeeded(
              controller.signal,
              false,
              editingVideo.thumbnailDataUrl
            );
            if (!thumbOutcome.ok) {
              setThumbError(thumbOutcome.error);
              setUploadError(thumbOutcome.error);
              return;
            }
            updates.thumbnailDataUrl = thumbOutcome.url;
          } else if (thumbnailDataUrl && thumbnailDataUrl !== editingVideo.thumbnailDataUrl && thumbnailDataUrl.startsWith("https://")) {
            updates.thumbnailDataUrl = thumbnailDataUrl;
          }

          updates.source = "link";
          updates.linkUrl = linkResult.cleanUrl;
          updates.embedUrl = linkResult.embedUrl;
          updates.videoUrl = undefined;
          updates.videoBlob = undefined;
          updates.fileSize = undefined;
          updates.duration = undefined;
          updates.mimeType = undefined;
        } else {
          if (selectedFile) {
            const check = await validateVideoFile(selectedFile);
            if (!check.valid) {
              setUploadError(check.error || "Invalid video file.");
              return;
            }

            setIsUploading(true);
            setUploadError("");
            setThumbError("");
            setUploadProgress(5);

            const videoRes = await uploadToCloudinary(selectedFile, {
              resourceType: "video",
              signal: controller.signal,
              onProgress: (percent) => setUploadProgress(Math.max(5, Math.min(90, percent))),
            });

            if (!videoRes.ok) {
              setUploadError(
                videoRes.errorCode === "ABORTED"
                  ? "Upload cancelled. Existing video was preserved."
                  : videoRes.error
              );
              return;
            }

            updates.source = "uploaded";
            updates.videoUrl = videoRes.secureUrl;
            updates.videoBlob = selectedFile;
            updates.fileSize = selectedFile.size;
            updates.duration = videoRes.duration ?? videoDuration;
            updates.mimeType = selectedFile.type;
            updates.linkUrl = undefined;
            updates.embedUrl = undefined;
          }

          if (pendingThumbFile || (selectedFile && autoThumbBlob)) {
            setIsUploading(true);
            setUploadError("");
            setThumbError("");
            const thumbOutcome = await uploadThumbnailIfNeeded(
              controller.signal,
              Boolean(selectedFile),
              editingVideo.thumbnailDataUrl
            );
            if (!thumbOutcome.ok) {
              setThumbError(thumbOutcome.error);
              setUploadError(thumbOutcome.error);
              return;
            }
            if (thumbOutcome.url) {
              updates.thumbnailDataUrl = thumbOutcome.url;
            }
          }
        }

        await updateVideo(editingVideo.id, updates);
        setUploadProgress(100);
        clearPendingThumb();
        setAutoThumbBlob(null);
        showToast("Video updated successfully!");
        setIsModalOpen(false);
      } else {
        if (activeTab === "upload") {
          if (!selectedFile) {
            alert("Please select an MP4 or WebM video file to upload.");
            return;
          }

          const check = await validateVideoFile(selectedFile);
          if (!check.valid) {
            setUploadError(check.error || "Invalid video file.");
            return;
          }

          setIsUploading(true);
          setUploadError("");
          setThumbError("");
          setUploadProgress(5);

          const videoRes = await uploadToCloudinary(selectedFile, {
            resourceType: "video",
            signal: controller.signal,
            onProgress: (percent) => setUploadProgress(Math.max(5, Math.min(90, percent))),
          });

          if (!videoRes.ok) {
            setUploadError(
              videoRes.errorCode === "ABORTED" ? "Upload cancelled." : videoRes.error
            );
            return;
          }

          const thumbOutcome = await uploadThumbnailIfNeeded(controller.signal, true);
          if (!thumbOutcome.ok) {
            setThumbError(thumbOutcome.error);
            setUploadError(thumbOutcome.error);
            return;
          }

          setUploadProgress(95);
          await addVideo({
            title: title.trim(),
            caption: caption.trim() || undefined,
            category: finalCategory,
            eventDate,
            source: "uploaded",
            status,
            showOnHome,
            duration: videoRes.duration ?? videoDuration,
            fileSize: selectedFile.size,
            mimeType: selectedFile.type,
            videoBlob: selectedFile,
            videoUrl: videoRes.secureUrl,
            thumbnailDataUrl: thumbOutcome.url,
            confirmedPermission,
          });

          setUploadProgress(100);
          clearPendingThumb();
          setAutoThumbBlob(null);
          showToast("Video uploaded and saved successfully!");
          setIsModalOpen(false);
        } else {
          const linkResult = parsedLink && parsedLink.valid ? parsedLink : parseVideoLink(linkInput);
          if (!linkResult || !linkResult.valid) {
            setUploadError(linkResult?.error || "Please provide a valid YouTube, Vimeo, or direct https:// (.mp4 / .webm) link.");
            return;
          }

          setIsUploading(true);
          setUploadError("");
          setThumbError("");

          const thumbOutcome = await uploadThumbnailIfNeeded(controller.signal, false);
          if (!thumbOutcome.ok) {
            setThumbError(thumbOutcome.error);
            setUploadError(thumbOutcome.error);
            return;
          }

          await addVideo({
            title: title.trim(),
            caption: caption.trim() || undefined,
            category: finalCategory,
            eventDate,
            source: "link",
            status,
            showOnHome,
            linkUrl: linkResult.cleanUrl,
            embedUrl: linkResult.embedUrl,
            thumbnailDataUrl: thumbOutcome.url,
            confirmedPermission,
          });

          clearPendingThumb();
          showToast("Video link added successfully!");
          setIsModalOpen(false);
        }
      }
    } catch (err: any) {
      setUploadError(err?.message || "Failed to save video.");
    } finally {
      setIsUploading(false);
      if (uploadAbortRef.current === controller) {
        uploadAbortRef.current = null;
      }
    }
  };

  // Reorder videos (Move up / down)
  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= videos.length) return;

    const reordered = [...videos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    await reorderVideos(reordered.map((v) => v.id));
    setVideos(reordered);
    showToast("Video order updated.");
  };

  // Toggle publish status
  const handleToggleStatus = async (vid: MediaVideoItem) => {
    const nextStatus = vid.status === "Published" ? "Draft" : "Published";
    await updateVideo(vid.id, { status: nextStatus });
    showToast(`Video marked as ${nextStatus}.`);
  };

  // Toggle show on home
  const handleToggleHome = async (vid: MediaVideoItem) => {
    const next = !vid.showOnHome;
    await updateVideo(vid.id, { showOnHome: next });
    showToast(next ? "Video set as Home page spotlight!" : "Video removed from Home spotlight.");
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await removeVideo(deleteTarget.id);
    setDeleteTarget(null);
    showToast("Video deleted permanently.");
  };

  // Toggle hide built-in media item
  const handleToggleHideBuiltin = async (id: string, name: string) => {
    const updated = await toggleHideBuiltinMedia(id);
    setHiddenBuiltin(updated);
    const isHidden = updated.includes(id);
    showToast(isHidden ? `"${name}" hidden from public gallery.` : `"${name}" restored to gallery.`);
  };

  // Filtered custom videos
  const filteredCustomVideos = videos.filter((v) => {
    if (sourceFilter === "builtin") return false;
    if (sourceFilter === "uploaded" && v.source !== "uploaded") return false;
    if (sourceFilter === "link" && v.source !== "link") return false;
    if (statusFilter !== "All" && v.status !== statusFilter) return false;
    if (categoryFilter !== "All" && v.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        v.title.toLowerCase().includes(q) ||
        (v.caption && v.caption.toLowerCase().includes(q)) ||
        v.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered built-in media
  const filteredBuiltin = mediaData.filter((m) => {
    if (sourceFilter === "uploaded" || sourceFilter === "link") return false;
    if (statusFilter === "Draft") return false;
    if (categoryFilter !== "All" && m.event !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        m.caption.toLowerCase().includes(q) ||
        m.alt.toLowerCase().includes(q) ||
        m.event.toLowerCase().includes(q)
      );
    }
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
              <Film size={22} color="var(--coral)" />
              Videos &amp; Media Manager
            </h2>
            <p className="dash-card__subtitle">
              Upload MP4/WebM videos, link YouTube/Vimeo reels, manage home spotlight &amp; gallery items
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            {/* Storage Info Badge */}
            {storageInfo && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 14px",
                  borderRadius: "12px",
                  background: storageInfo.percentUsed > 80 ? "#fef2f2" : "#f8fafc",
                  border: `1.5px solid ${storageInfo.percentUsed > 80 ? "#fca5a5" : "#e2e8f0"}`,
                  fontSize: "12px",
                  fontWeight: 600,
                  color: storageInfo.percentUsed > 80 ? "#dc2626" : "var(--navy)",
                }}
                title="Browser IndexedDB persistent storage"
              >
                <HardDrive size={15} color={storageInfo.percentUsed > 80 ? "#dc2626" : "var(--coral)"} />
                <span>
                  Storage: <strong>{storageInfo.usageMB} MB</strong> used (~{storageInfo.remainingMB} MB free)
                </span>
              </div>
            )}

            <button type="button" className="dash-btn-coral" onClick={handleOpenCreate}>
              <Plus size={16} />
              <span>Add Video</span>
            </button>
          </div>
        </div>

        {/* Toolbar: Search & Filters */}
        <div className="dash-notices-toolbar">
          <div className="dash-notices-search">
            <Search size={16} className="dash-notices-search-icon" />
            <input
              type="text"
              className="dash-notices-search-input"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Search videos by title, caption, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="dash-filter-select"
              style={{ height: "36px", padding: "0 10px", borderRadius: "8px" }}
            >
              <option value="All">All Categories ({allCategories.length})</option>
              {allCategories.map((cat) => (
                <option value={cat} key={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Source Filter */}
            <div className="dash-notices-filter-tabs">
              {(["All", "uploaded", "link", "builtin"] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  className={`dash-notice-tab-btn ${sourceFilter === src ? "active" : ""}`}
                  onClick={() => setSourceFilter(src)}
                >
                  {src === "All"
                    ? "All Sources"
                    : src === "uploaded"
                      ? "Uploaded MP4/WebM"
                      : src === "link"
                        ? "YouTube / Vimeo"
                        : "Built-in (64)"}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="dash-notices-filter-tabs">
              {(["All", "Published", "Draft"] as const).map((st) => (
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

        {/* Custom Videos Grid */}
        <div style={{ marginTop: "24px" }}>
          <h3 style={{ fontFamily: "var(--heading)", fontSize: "16px", color: "var(--navy)", margin: "0 0 16px" }}>
            Custom School Videos ({filteredCustomVideos.length})
          </h3>

          {filteredCustomVideos.length === 0 ? (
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
              <Film size={36} color="var(--muted)" style={{ margin: "0 auto 10px" }} />
              <p style={{ margin: 0 }}>No custom videos found matching the filter criteria.</p>
              <button
                type="button"
                className="button button--secondary"
                style={{ marginTop: "14px" }}
                onClick={handleOpenCreate}
              >
                + Add Your First Video
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "20px",
              }}
            >
              {filteredCustomVideos.map((vid, idx) => (
                <div
                  key={vid.id}
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    border: "1.5px solid #e2e8f0",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* Thumbnail & Badges */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "190px",
                      background: "#0f172a",
                      overflow: "hidden",
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      if (vid.source === "link") {
                        setPreviewVideo({
                          title: vid.title,
                          source: "link",
                          url: vid.linkUrl || "",
                          embedUrl: vid.embedUrl,
                          poster: vid.thumbnailDataUrl,
                        });
                      } else if (vid.videoUrl) {
                        setPreviewVideo({
                          title: vid.title,
                          source: "uploaded",
                          url: vid.videoUrl,
                          poster: vid.thumbnailDataUrl,
                        });
                      } else if (vid.videoBlob) {
                        const blobUrl = URL.createObjectURL(vid.videoBlob);
                        setPreviewVideo({
                          title: vid.title,
                          source: "uploaded",
                          url: blobUrl,
                          poster: vid.thumbnailDataUrl,
                        });
                      }
                    }}
                  >
                    {vid.thumbnailDataUrl ? (
                      <img
                        src={vid.thumbnailDataUrl}
                        alt={vid.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "grid",
                          placeItems: "center",
                          color: "#64748b",
                        }}
                      >
                        <Film size={40} />
                      </div>
                    )}

                    {/* Play Overlay Icon */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "grid",
                        placeItems: "center",
                        background: "rgba(0,0,0,0.3)",
                      }}
                    >
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "50%",
                          background: "rgba(255,255,255,0.9)",
                          display: "grid",
                          placeItems: "center",
                          color: "var(--coral)",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                        }}
                      >
                        <Play size={22} fill="var(--coral)" />
                      </div>
                    </div>

                    {/* Top Left: Source & Status */}
                    <div style={{ position: "absolute", top: "10px", left: "10px", display: "flex", gap: "6px" }}>
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: "99px",
                          fontSize: "11px",
                          fontWeight: 700,
                          background: vid.source === "uploaded" ? "rgba(15, 23, 42, 0.75)" : "#dc2626",
                          color: "#ffffff",
                          backdropFilter: "blur(4px)",
                        }}
                      >
                        {vid.source === "uploaded" ? "Uploaded MP4" : "YouTube / Vimeo"}
                      </span>
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: "99px",
                          fontSize: "11px",
                          fontWeight: 700,
                          background: vid.status === "Published" ? "#16a34a" : "#64748b",
                          color: "#ffffff",
                        }}
                      >
                        {vid.status}
                      </span>
                    </div>

                    {/* Top Right: Home Spotlight Badge */}
                    {vid.showOnHome && (
                      <span
                        style={{
                          position: "absolute",
                          top: "10px",
                          right: "10px",
                          padding: "4px 10px",
                          borderRadius: "99px",
                          fontSize: "11px",
                          fontWeight: 700,
                          background: "var(--coral)",
                          color: "#ffffff",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                        }}
                      >
                        <Star size={12} fill="#ffffff" /> Home Spotlight
                      </span>
                    )}

                    {/* Bottom Right: Duration & Size */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "8px",
                        right: "10px",
                        display: "flex",
                        gap: "6px",
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#ffffff",
                        background: "rgba(0,0,0,0.65)",
                        padding: "2px 8px",
                        borderRadius: "6px",
                      }}
                    >
                      {vid.duration ? (
                        <span>
                          {Math.floor(vid.duration / 60)}:
                          {(Math.floor(vid.duration % 60) < 10 ? "0" : "") + Math.floor(vid.duration % 60)}
                        </span>
                      ) : null}
                      {vid.fileSize && <span>• {(vid.fileSize / (1024 * 1024)).toFixed(1)}MB</span>}
                    </div>
                  </div>

                  {/* Body */}
                  <div style={{ padding: "16px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "var(--coral)",
                          background: "var(--coral-pale)",
                          padding: "2px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        {vid.category}
                      </span>
                      <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>{vid.eventDate}</span>
                    </div>

                    <h4
                      style={{
                        margin: "0 0 6px",
                        fontFamily: "var(--heading)",
                        fontSize: "16px",
                        fontWeight: 700,
                        color: "var(--navy)",
                        lineHeight: 1.3,
                      }}
                    >
                      {vid.title}
                    </h4>

                    {vid.caption && (
                      <p
                        style={{
                          margin: "0 0 14px",
                          fontFamily: "var(--body)",
                          fontSize: "13px",
                          color: "#64748b",
                          lineHeight: 1.45,
                          flexGrow: 1,
                        }}
                      >
                        {vid.caption}
                      </p>
                    )}

                    {/* Actions Bar */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "6px",
                        paddingTop: "12px",
                        borderTop: "1px solid #f1f5f9",
                        marginTop: "auto",
                        flexWrap: "wrap",
                      }}
                    >
                      {/* Left: Reorder buttons */}
                      <div style={{ display: "flex", gap: "3px" }}>
                        <button
                          type="button"
                          className="dash-notice-btn"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, "up")}
                          title="Move up in gallery order"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="dash-notice-btn"
                          disabled={idx === filteredCustomVideos.length - 1}
                          onClick={() => handleMove(idx, "down")}
                          title="Move down in gallery order"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>

                      {/* Right: Toggle Home, Status, Edit, Delete */}
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="dash-notice-btn"
                          style={{
                            color: vid.showOnHome ? "#b45309" : "#64748b",
                            background: vid.showOnHome ? "#fef3c7" : undefined,
                          }}
                          onClick={() => handleToggleHome(vid)}
                          title={vid.showOnHome ? "Unset from Home" : "Set as Home Spotlight"}
                        >
                          <Star size={13} fill={vid.showOnHome ? "#b45309" : "none"} />
                          <span>{vid.showOnHome ? "Home" : "Feature"}</span>
                        </button>

                        <button
                          type="button"
                          className="dash-notice-btn"
                          onClick={() => handleToggleStatus(vid)}
                          title={vid.status === "Published" ? "Unpublish to draft" : "Publish to website"}
                        >
                          {vid.status === "Published" ? <Eye size={13} /> : <EyeOff size={13} />}
                          <span>{vid.status === "Published" ? "Live" : "Draft"}</span>
                        </button>

                        <button
                          type="button"
                          className="dash-notice-btn"
                          onClick={() => handleOpenEdit(vid)}
                          title="Edit video"
                        >
                          <Edit2 size={13} />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          className="dash-notice-btn dash-notice-btn--danger"
                          onClick={() => setDeleteTarget(vid)}
                          title="Delete video"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Built-in Media Section (64 Items) */}
        {(sourceFilter === "All" || sourceFilter === "builtin") && (
          <div style={{ marginTop: "40px", paddingTop: "24px", borderTop: "2px dashed #e2e8f0" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div>
                <h3 style={{ fontFamily: "var(--heading)", fontSize: "16px", color: "var(--navy)", margin: 0 }}>
                  Built-in Gallery Media ({filteredBuiltin.length} items, {hiddenBuiltin.length} hidden)
                </h3>
                <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: "var(--muted)" }}>
                  Pre-packaged school photos and videos from media.json. Can be toggled visible/hidden from public site.
                </p>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "16px",
              }}
            >
              {filteredBuiltin.map((item) => {
                const isHidden = hiddenBuiltin.includes(item.id);
                return (
                  <div
                    key={item.id}
                    style={{
                      background: "#ffffff",
                      borderRadius: "14px",
                      border: `1.5px solid ${isHidden ? "#fecaca" : "#e2e8f0"}`,
                      opacity: isHidden ? 0.6 : 1,
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                    }}
                  >
                    <div style={{ position: "relative", width: "100%", height: "140px", background: "#f1f5f9" }}>
                      <img
                        src={item.poster || item.src}
                        alt={item.caption}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        loading="lazy"
                      />
                      <span
                        style={{
                          position: "absolute",
                          top: "8px",
                          left: "8px",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "10px",
                          fontWeight: 700,
                          background: item.type === "video" ? "var(--coral)" : "rgba(15, 23, 42, 0.75)",
                          color: "#ffffff",
                        }}
                      >
                        {item.type === "video" ? "Built-in Video" : "Photo"}
                      </span>

                      {isHidden && (
                        <span
                          style={{
                            position: "absolute",
                            top: "8px",
                            right: "8px",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            fontSize: "10px",
                            fontWeight: 700,
                            background: "#dc2626",
                            color: "#ffffff",
                          }}
                        >
                          Hidden
                        </span>
                      )}
                    </div>

                    <div style={{ padding: "12px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                      <span style={{ fontSize: "11px", color: "var(--coral)", fontWeight: 700 }}>{item.event}</span>
                      <h5
                        style={{
                          margin: "4px 0 8px",
                          fontFamily: "var(--heading)",
                          fontSize: "14px",
                          color: "var(--navy)",
                          lineHeight: 1.3,
                        }}
                      >
                        {item.caption}
                      </h5>

                      <div style={{ marginTop: "auto", paddingTop: "8px", borderTop: "1px solid #f1f5f9" }}>
                        <button
                          type="button"
                          className="dash-notice-btn"
                          style={{
                            width: "100%",
                            justifyContent: "center",
                            color: isHidden ? "var(--navy)" : "#dc2626",
                            borderColor: isHidden ? "#cbd5e1" : "#fecdd3",
                          }}
                          onClick={() => handleToggleHideBuiltin(item.id, item.caption)}
                        >
                          {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                          <span>{isHidden ? "Unhide in Gallery" : "Hide from Gallery"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* ADD / EDIT VIDEO MODAL                                               */}
      {/* ==================================================================== */}
      {isModalOpen && (
        <div
          className="notice-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isUploading) setIsModalOpen(false);
          }}
        >
          <div className="notice-modal-card" style={{ maxWidth: "660px", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="notice-modal-header">
              <h3 style={{ margin: 0, fontFamily: "var(--heading)", fontSize: "20px", color: "var(--navy)" }}>
                {editingVideo ? "Edit Video" : "Add Video to School Gallery"}
              </h3>
              <button
                type="button"
                className="notice-modal-close"
                onClick={() => !isUploading && setIsModalOpen(false)}
                disabled={isUploading}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tabs (Upload vs Link) */}
            {!editingVideo && (
              <div
                style={{
                  display: "flex",
                  borderBottom: "1.5px solid #e2e8f0",
                  background: "#f8fafc",
                  padding: "0 24px",
                }}
              >
                <button
                  type="button"
                  aria-label="Upload video file"
                  style={{
                    padding: "12px 18px",
                    fontFamily: "var(--heading)",
                    fontSize: "14px",
                    fontWeight: 700,
                    border: "none",
                    background: "transparent",
                    color: activeTab === "upload" ? "var(--coral)" : "var(--muted)",
                    borderBottom: activeTab === "upload" ? "2.5px solid var(--coral)" : "2.5px solid transparent",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                  onClick={() => setActiveTab("upload")}
                >
                  <UploadCloud size={16} />
                  <span>Upload video file</span>
                </button>
                <button
                  type="button"
                  style={{
                    padding: "12px 18px",
                    fontFamily: "var(--heading)",
                    fontSize: "14px",
                    fontWeight: 700,
                    border: "none",
                    background: "transparent",
                    color: activeTab === "link" ? "var(--coral)" : "var(--muted)",
                    borderBottom: activeTab === "link" ? "2.5px solid var(--coral)" : "2.5px solid transparent",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                  onClick={() => setActiveTab("link")}
                >
                  <LinkIcon size={16} />
                  <span>Add by Link (YouTube / Vimeo / MP4)</span>
                </button>
              </div>
            )}

            <form onSubmit={handleSaveVideo}>
              <div className="notice-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "24px" }}>
                {/* TAB 1: UPLOAD */}
                {activeTab === "upload" && (
                  <div>
                    <label className="dash-field-label">Video File (MP4 or WebM, Max {MAX_VIDEO_SIZE_MB}MB) *</label>
                    <div
                      style={{
                        border: "2px dashed #cbd5e1",
                        borderRadius: "14px",
                        padding: "24px 16px",
                        textAlign: "center",
                        background: selectedFile ? "#f0fdf4" : "#f8fafc",
                        borderColor: selectedFile ? "#86efac" : "#cbd5e1",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handleFileSelect(e.dataTransfer.files[0]);
                        }
                      }}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="video/mp4,video/webm"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFileSelect(e.target.files[0]);
                          }
                        }}
                      />
                      <UploadCloud size={32} color={selectedFile ? "#16a34a" : "var(--coral)"} style={{ margin: "0 auto 8px" }} />
                      {selectedFile ? (
                        <div>
                          <strong style={{ display: "block", color: "#15803d", fontSize: "14px" }}>
                            {selectedFile.name}
                          </strong>
                          <span style={{ fontSize: "12px", color: "#64748b" }}>
                            {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB • Click or drop another file to replace
                          </span>
                        </div>
                      ) : (
                        <div>
                          <strong style={{ display: "block", color: "var(--navy)", fontSize: "14px" }}>
                            Choose a video from your device
                          </strong>
                          <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                            MP4 and WebM supported. (Note: iPhone/Mac .MOV files should be converted to MP4)
                          </span>
                        </div>
                      )}
                    </div>

                    {uploadError && (
                      <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                        <AlertTriangle size={14} /> {uploadError}
                      </div>
                    )}

                    {/* Progress Bar during upload */}
                    {isUploading && (
                      <div style={{ marginTop: "12px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                          <span>Uploading to Cloudinary &amp; saving...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div style={{ width: "100%", height: "8px", background: "#e2e8f0", borderRadius: "99px", overflow: "hidden" }}>
                          <div
                            style={{
                              width: `${uploadProgress}%`,
                              height: "100%",
                              background: "var(--coral)",
                              transition: "width 0.2s ease",
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          className="dash-notice-btn"
                          style={{ marginTop: "8px", color: "#dc2626" }}
                          onClick={() => {
                            uploadAbortRef.current?.abort();
                            setIsUploading(false);
                          }}
                        >
                          Cancel Upload
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: LINK */}
                {activeTab === "link" && (
                  <div className="dash-field-group">
                    <label className="dash-field-label">Video URL (YouTube, Vimeo, or https://...mp4) *</label>
                    <input
                      type="url"
                      className="dash-field-input"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      inputMode="url"
                      placeholder="e.g. https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                      value={linkInput}
                      onChange={(e) => handleLinkChange(e.target.value)}
                    />
                    <small style={{ color: "var(--muted)", fontSize: "11.5px" }}>
                      YouTube videos will be cleanly embedded via privacy-preserving <code>youtube-nocookie.com</code>.
                    </small>

                    {parsedLink?.valid && (
                      <div
                        style={{
                          marginTop: "8px",
                          padding: "10px 14px",
                          borderRadius: "10px",
                          background: "#f0fdf4",
                          border: "1px solid #bbf7d0",
                          fontSize: "12.5px",
                          color: "#15803d",
                        }}
                      >
                        <Check size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "6px" }} />
                        Valid {parsedLink.type?.toUpperCase()} link verified.
                      </div>
                    )}

                    {uploadError && (
                      <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                        <AlertTriangle size={13} style={{ display: "inline", verticalAlign: "middle" }} /> {uploadError}
                      </div>
                    )}
                  </div>
                )}

                {/* Common Fields */}
                <div className="dash-field-group">
                  <label className="dash-field-label">Video Title *</label>
                  <input
                    type="text"
                    required
                    className="dash-field-input"
                    placeholder="e.g. Annual Day Cultural Dance &amp; Celebration"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="dash-field-group">
                  <label className="dash-field-label">Short Caption / Description</label>
                  <input
                    type="text"
                    className="dash-field-input"
                    placeholder="Brief 1-2 sentence description for gallery &amp; video player"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>

                <div className="dash-form-grid">
                  <div className="dash-field-group">
                    <label className="dash-field-label">Event Category *</label>
                    <select
                      className="dash-field-input"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {allCategories.map((cat) => (
                        <option value={cat} key={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">+ Create New Category</option>
                    </select>
                    {category === "__custom__" && (
                      <input
                        type="text"
                        required
                        className="dash-field-input"
                        placeholder="Type new category name..."
                        style={{ marginTop: "6px" }}
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                      />
                    )}
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Event Date *</label>
                    <input
                      type="date"
                      required
                      className="dash-field-input"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                    />
                  </div>

                  <div className="dash-field-group">
                    <label className="dash-field-label">Publishing Status *</label>
                    <select
                      className="dash-field-input"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as "Published" | "Draft")}
                    >
                      <option value="Published">Published (Visible in Gallery)</option>
                      <option value="Draft">Draft (Internal Only)</option>
                    </select>
                  </div>

                  <div className="dash-field-group" style={{ justifyContent: "flex-end" }}>
                    <label className="dash-pin-card">
                      <input
                        type="checkbox"
                        checked={showOnHome}
                        onChange={(e) => setShowOnHome(e.target.checked)}
                      />
                      <Star size={15} color="#c2410c" />
                      <span>Show as Home Page Video</span>
                    </label>
                  </div>
                </div>

                {/* Thumbnail Preview & Custom Upload */}
                <div>
                  <label className="dash-field-label">Video Thumbnail / Poster Frame</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div
                      style={{
                        width: "120px",
                        height: "72px",
                        borderRadius: "10px",
                        background: "#0f172a",
                        overflow: "hidden",
                        border: "1.5px solid #cbd5e1",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      {thumbPreviewUrl || thumbnailDataUrl ? (
                        <img
                          src={thumbPreviewUrl || thumbnailDataUrl}
                          alt="Thumbnail preview"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <Film size={24} color="#64748b" />
                      )}
                    </div>
                    <div>
                      <input
                        type="file"
                        ref={thumbInputRef}
                        accept="image/webp,image/jpeg,image/png"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleCustomThumbnail(e.target.files[0]);
                          }
                        }}
                      />
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="button button--secondary"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          disabled={isUploading}
                          onClick={() => thumbInputRef.current?.click()}
                        >
                          Replace with Custom Image
                        </button>
                        {pendingThumbFile && (
                          <button
                            type="button"
                            className="dash-notice-btn"
                            disabled={isUploading}
                            onClick={() => {
                              clearPendingThumb();
                              setThumbError("");
                            }}
                          >
                            Discard Custom Image
                          </button>
                        )}
                      </div>
                      <p style={{ margin: "4px 0 0", fontSize: "11px", color: "var(--muted)" }}>
                        {pendingThumbFile
                          ? `Selected: ${pendingThumbFile.name} (uploads on save)`
                          : thumbnailDataUrl
                            ? "Thumbnail preview ready"
                            : "Upload custom JPEG, PNG, or WebP (Max 5 MB)"}
                      </p>
                      {thumbError && (
                        <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px", display: "flex", alignItems: "center", gap: "5px" }}>
                          <AlertTriangle size={13} /> {thumbError}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Required Permission Checkbox */}
                <div
                  style={{
                    background: "#fff7ed",
                    border: "1.5px solid #fed7aa",
                    padding: "12px 14px",
                    borderRadius: "12px",
                    marginTop: "6px",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      cursor: "pointer",
                      fontSize: "13px",
                      color: "#9a3412",
                      lineHeight: 1.45,
                    }}
                  >
                    <input
                      type="checkbox"
                      required
                      checked={confirmedPermission}
                      onChange={(e) => setConfirmedPermission(e.target.checked)}
                      style={{ marginTop: "3px", width: "16px", height: "16px", accentColor: "var(--coral)" }}
                    />
                    <span>
                      <strong>Required Permission:</strong> I confirm the school has parents' consent and permission to
                      publish children shown in this video on the website and public channels.
                    </span>
                  </label>
                </div>
              </div>

              <div className="notice-modal-footer">
                <button
                  type="button"
                  className="button button--secondary"
                  disabled={isUploading}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={isUploading}
                >
                  {isUploading ? "Saving Video..." : editingVideo ? "Save Changes" : "Save & Publish Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIDEO PREVIEW MODAL                                                  */}
      {/* ==================================================================== */}
      {previewVideo && (
        <div
          className="notice-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              if (previewVideo.source === "uploaded" && previewVideo.url.startsWith("blob:")) {
                URL.revokeObjectURL(previewVideo.url);
              }
              setPreviewVideo(null);
            }
          }}
        >
          <div className="notice-modal-card" style={{ maxWidth: "780px", overflow: "hidden", background: "#0f172a" }}>
            <div
              style={{
                padding: "14px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#1e293b",
                color: "#ffffff",
              }}
            >
              <strong style={{ fontFamily: "var(--heading)", fontSize: "16px" }}>{previewVideo.title}</strong>
              <button
                type="button"
                className="notice-modal-close"
                style={{ background: "#334155", color: "#ffffff" }}
                onClick={() => {
                  if (previewVideo.source === "uploaded" && previewVideo.url.startsWith("blob:")) {
                    URL.revokeObjectURL(previewVideo.url);
                  }
                  setPreviewVideo(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ position: "relative", width: "100%", height: "440px", background: "#000000" }}>
              {previewVideo.source === "link" && previewVideo.embedUrl && !/\.(mp4|webm)(\?|$)/i.test(previewVideo.embedUrl) ? (
                <iframe
                  src={previewVideo.embedUrl}
                  title={previewVideo.title}
                  style={{ width: "100%", height: "100%", border: "none" }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <VideoPlayer
                  src={previewVideo.url}
                  poster={previewVideo.poster}
                  autoPlay
                  preload="metadata"
                  playsInline
                  isPopup
                  onClose={() => {
                    if (previewVideo.source === "uploaded" && previewVideo.url.startsWith("blob:")) {
                      URL.revokeObjectURL(previewVideo.url);
                    }
                    setPreviewVideo(null);
                  }}
                />
              )}
            </div>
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
                  Delete Video?
                </h4>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "var(--muted)" }}>
                  Are you sure you want to delete <strong>"{deleteTarget.title}"</strong>?
                </p>
              </div>
            </div>

            <p style={{ fontSize: "13.5px", color: "#475569", lineHeight: 1.5, margin: "0 0 20px" }}>
              This will permanently delete the video and its thumbnail from the browser storage and remove it from the
              school gallery. This action cannot be undone.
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
                Yes, Delete Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
