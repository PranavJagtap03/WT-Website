export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
export const MAX_VIDEO_SIZE_MB = 100;
export const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;

export const ALLOWED_VIDEO_MIME_TYPES = ["video/mp4", "video/webm"] as const;
export const ALLOWED_VIDEO_EXTENSIONS = [".mp4", ".webm"] as const;

export type CloudinaryResourceType = "video" | "image" | "auto";

export interface CloudinaryUploadOptions {
  resourceType?: CloudinaryResourceType;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface CloudinaryUploadSuccess {
  ok: true;
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  duration?: number;
  width?: number;
  height?: number;
  bytes: number;
}

export type CloudinaryUploadErrorCode =
  | "CONFIG_MISSING"
  | "VALIDATION_ERROR"
  | "TIMEOUT"
  | "ABORTED"
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "PARSE_ERROR";

export interface CloudinaryUploadError {
  ok: false;
  errorCode: CloudinaryUploadErrorCode;
  error: string;
  status?: number;
}

export type CloudinaryUploadResponse = CloudinaryUploadSuccess | CloudinaryUploadError;

function getLowerExtension(fileName?: string): string {
  if (!fileName || typeof fileName !== "string") return "";
  const idx = fileName.lastIndexOf(".");
  return idx >= 0 ? fileName.slice(idx).toLowerCase() : "";
}

export function validateImageFile(file: File | Blob): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "Please select an image file." };
  }

  const mime = (file.type || "").toLowerCase();
  const fileName = "name" in file && typeof (file as File).name === "string" ? (file as File).name : "";
  const ext = getLowerExtension(fileName);

  if (mime === "image/svg+xml" || ext === ".svg" || ext === ".svgz") {
    return {
      valid: false,
      error: "SVG images are not allowed for security reasons. Please upload a JPEG, PNG, or WebP image.",
    };
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: `Unsupported image type (${mime || "unknown"}). Only JPEG, PNG, and WebP images are allowed.`,
    };
  }

  if (fileName && !ALLOWED_IMAGE_EXTENSIONS.includes(ext as (typeof ALLOWED_IMAGE_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: `Unsupported image extension (${ext || "none"}). Only .jpg, .jpeg, .png, and .webp files are allowed.`,
    };
  }

  if (typeof file.size !== "number" || file.size <= 0) {
    return { valid: false, error: "Selected image file is empty." };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the ${MAX_IMAGE_SIZE_MB} MB limit.`,
    };
  }

  return { valid: true };
}

export function validateVideoUploadFile(file: File | Blob): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "Please select a video file." };
  }

  const mime = (file.type || "").toLowerCase();
  const fileName = "name" in file && typeof (file as File).name === "string" ? (file as File).name : "";
  const ext = getLowerExtension(fileName);

  if (!ALLOWED_VIDEO_MIME_TYPES.includes(mime as (typeof ALLOWED_VIDEO_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: `Unsupported file type (${mime || "unknown"}). Only MP4 and WebM videos are supported.`,
    };
  }

  if (fileName && !ALLOWED_VIDEO_EXTENSIONS.includes(ext as (typeof ALLOWED_VIDEO_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: `Unsupported video extension (${ext || "none"}). Only .mp4 and .webm files are allowed.`,
    };
  }

  if (typeof file.size !== "number" || file.size <= 0) {
    return { valid: false, error: "Selected video file is empty." };
  }

  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds maximum limit of ${MAX_VIDEO_SIZE_MB}MB.`,
    };
  }

  return { valid: true };
}

export async function uploadToCloudinary(
  file: File | Blob,
  optionsOrType: CloudinaryUploadOptions | CloudinaryResourceType = "auto"
): Promise<CloudinaryUploadResponse> {
  const resourceType: CloudinaryResourceType =
    typeof optionsOrType === "string" ? optionsOrType : optionsOrType.resourceType || "auto";

  if (resourceType === "image") {
    const check = validateImageFile(file);
    if (!check.valid) {
      return {
        ok: false,
        errorCode: "VALIDATION_ERROR",
        error: check.error || "Invalid image file.",
      };
    }
  } else if (resourceType === "video") {
    const check = validateVideoUploadFile(file);
    if (!check.valid) {
      return {
        ok: false,
        errorCode: "VALIDATION_ERROR",
        error: check.error || "Invalid video file.",
      };
    }
  }

  return {
    ok: false,
    errorCode: "CONFIG_MISSING",
    error: "Media upload backend is not connected yet. Connect your upload endpoint in src/services/cloudinaryService.ts.",
  };
}
