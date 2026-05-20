/** Shared upload limits for Download Center admin uploads (keep in sync with API route). */
export const DOWNLOAD_UPLOAD_MAX_BYTES = 100 * 1024 * 1024;
export const DOWNLOAD_UPLOAD_MAX_LABEL = "100MB";

export const downloadUploadRouteConfig = {
  maxFileSizeBytes: DOWNLOAD_UPLOAD_MAX_BYTES,
  maxFileSizeLabel: DOWNLOAD_UPLOAD_MAX_LABEL,
  allowedExtensions: [".zip", ".rar", ".7z", ".exe", ".msi", ".dll", ".pdf", ".txt"] as const,
} as const;
