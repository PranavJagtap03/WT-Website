import mediaData from "../data/media.json";
import { MAX_VIDEO_SIZE_MB as CLOUDINARY_MAX_VIDEO_SIZE_MB, validateVideoUploadFile } from "./cloudinaryService";

export const MAX_VIDEO_SIZE_MB = CLOUDINARY_MAX_VIDEO_SIZE_MB;
const EVENT_MEDIA_UPDATED = "gc-media-store-updated";

export type VideoSource = "uploaded" | "link";
export type VideoStatus = "Published" | "Draft";

export interface MediaVideoItem {
  id: string;
  title: string;
  caption?: string;
  category: string;
  eventDate: string;
  source: VideoSource;
  status: VideoStatus;
  showOnHome: boolean;
  order: number;
  createdAt: string;
  duration?: number;
  fileSize?: number;
  mimeType?: string;
  videoBlob?: Blob;
  videoUrl?: string;
  linkUrl?: string;
  embedUrl?: string;
  thumbnailDataUrl?: string;
  confirmedPermission: boolean;
}

export interface GalleryMergedItem {
  id: string;
  type: "video" | "image";
  src: string;
  poster?: string | null;
  event: string;
  category: string;
  caption: string;
  alt: string;
  source: "uploaded" | "link" | "builtin";
  embedUrl?: string;
  isBlob?: boolean;
  videoBlob?: Blob;
  order?: number;
}

let customVideos: MediaVideoItem[] = [];
let hiddenBuiltinIds: string[] = [];

function notifyUpdate(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_MEDIA_UPDATED));
  }
}

export async function getStorageEstimate(): Promise<{
  usageMB: number;
  quotaMB: number;
  percentUsed: number;
  remainingMB: number;
} | null> {
  return { usageMB: 0, quotaMB: 100, percentUsed: 0, remainingMB: 100 };
}

export async function validateVideoFile(file: File): Promise<{ valid: boolean; error?: string }> {
  return validateVideoUploadFile(file);
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const ALLOWED_VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

export function parseVideoLink(url: string): {
  valid: boolean;
  type?: "youtube" | "vimeo" | "mp4" | "webm";
  cleanUrl?: string;
  embedUrl?: string;
  error?: string;
} {
  if (!url || !url.trim()) {
    return { valid: false, error: "Please enter a valid video link." };
  }

  try {
    const raw = url.trim();
    if (raw.startsWith("//")) {
      return { valid: false, error: "Please provide a full https:// video URL." };
    }
    const schemeMatch = raw.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
    if (schemeMatch) {
      const scheme = schemeMatch[1].toLowerCase();
      if (scheme !== "https" && scheme !== "http") {
        return {
          valid: false,
          error: `Unsupported URL scheme (${scheme}:). Only https:// links are allowed.`,
        };
      }
    }

    const parsed = new URL(schemeMatch ? raw : `https://${raw}`);
    const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");

    if (ALLOWED_YOUTUBE_HOSTS.has(host)) {
      let videoId = "";
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (host === "youtu.be" || host === "www.youtu.be") {
        videoId = segments[0] || "";
      } else if (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live") {
        videoId = segments[1] || "";
      } else if (parsed.pathname === "/" || segments[0] === "watch") {
        videoId = parsed.searchParams.get("v") || "";
      }
      if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        return {
          valid: true,
          type: "youtube",
          cleanUrl: `https://www.youtube.com/watch?v=${videoId}`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        };
      }
      return { valid: false, error: "Please provide a valid YouTube video URL." };
    }

    if (ALLOWED_VIMEO_HOSTS.has(host)) {
      const vimeoId = parsed.pathname.split("/").filter(Boolean).find((p) => /^\d+$/.test(p));
      if (vimeoId) {
        return {
          valid: true,
          type: "vimeo",
          cleanUrl: `https://vimeo.com/${vimeoId}`,
          embedUrl: `https://player.vimeo.com/video/${vimeoId}?dnt=1`,
        };
      }
      return { valid: false, error: "Please provide a valid Vimeo video URL." };
    }

    const lowerPath = parsed.pathname.toLowerCase();
    if (lowerPath.endsWith(".mp4") || lowerPath.endsWith(".webm")) {
      if (parsed.protocol !== "https:") {
        return { valid: false, error: "Direct video URLs must use https://." };
      }
      const clean = parsed.origin + parsed.pathname;
      return {
        valid: true,
        type: lowerPath.endsWith(".webm") ? "webm" : "mp4",
        cleanUrl: clean,
        embedUrl: clean,
      };
    }

    return {
      valid: false,
      error: "Please provide a valid YouTube, Vimeo, or direct https:// (.mp4 / .webm) link.",
    };
  } catch {
    return { valid: false, error: "Invalid URL address format." };
  }
}

export async function extractVideoMeta(
  _blob: Blob
): Promise<{ duration: number; thumbnailDataUrl: string; thumbnailBlob?: Blob | null }> {
  return { duration: 0, thumbnailDataUrl: "", thumbnailBlob: null };
}

export async function listVideos(): Promise<MediaVideoItem[]> {
  return [...customVideos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function addVideo(
  item: Omit<MediaVideoItem, "id" | "order" | "createdAt">
): Promise<MediaVideoItem> {
  const newItem: MediaVideoItem = {
    ...item,
    id: `vid-${Date.now()}`,
    order: customVideos.length + 1,
    createdAt: new Date().toISOString(),
  };
  customVideos = [...customVideos, newItem];
  notifyUpdate();
  return newItem;
}

export async function updateVideo(
  id: string,
  updates: Partial<MediaVideoItem>
): Promise<MediaVideoItem> {
  const existing = customVideos.find((v) => v.id === id);
  if (!existing) throw new Error(`Video with id "${id}" not found.`);
  const updated = { ...existing, ...updates };
  customVideos = customVideos.map((v) => (v.id === id ? updated : v));
  notifyUpdate();
  return updated;
}

export async function removeVideo(id: string): Promise<boolean> {
  customVideos = customVideos.filter((v) => v.id !== id);
  notifyUpdate();
  return true;
}

export async function reorderVideos(orderedIds: string[]): Promise<boolean> {
  const map = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  customVideos = customVideos.map((v) => ({ ...v, order: map.get(v.id) ?? v.order }));
  notifyUpdate();
  return true;
}

export async function getHomeVideo(): Promise<MediaVideoItem | null> {
  return customVideos.find((v) => v.status === "Published" && v.showOnHome) || null;
}

export async function getHiddenBuiltinIds(): Promise<string[]> {
  return [...hiddenBuiltinIds];
}

export async function toggleHideBuiltinMedia(id: string): Promise<string[]> {
  hiddenBuiltinIds = hiddenBuiltinIds.includes(id)
    ? hiddenBuiltinIds.filter((x) => x !== id)
    : [...hiddenBuiltinIds, id];
  notifyUpdate();
  return [...hiddenBuiltinIds];
}

export async function getAllGalleryItems(): Promise<GalleryMergedItem[]> {
  const hiddenSet = new Set(hiddenBuiltinIds);
  const builtinItems: GalleryMergedItem[] = (mediaData as Array<Record<string, any>>)
    .filter((m) => !hiddenSet.has(m.id))
    .map((m) => ({
      id: m.id,
      type: m.type as "video" | "image",
      src: m.src,
      poster: m.poster || null,
      event: m.event,
      category: m.category || m.event,
      caption: m.caption,
      alt: m.alt,
      source: "builtin" as const,
      order: 9999,
    }));

  return builtinItems;
}

export function subscribeToMediaUpdates(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(EVENT_MEDIA_UPDATED, handler);
  return () => {
    window.removeEventListener(EVENT_MEDIA_UPDATED, handler);
  };
}
