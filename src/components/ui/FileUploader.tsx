"use client";

import { upload } from "@vercel/blob/client";
import { useCallback, useId, useRef, useState } from "react";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type UploadResult = {
  url: string;
  downloadUrl: string;
  pathname: string;
  contentType: string;
  contentDisposition: string;
  fileName: string;
  fileSize: number;
};

type FileUploaderProps = {
  accept?: string;
  maxSizeBytes?: number;
  uploadPathname: string;
  allowedContentTypes?: string[];
  clientPayload?: Record<string, unknown>;
  onUploadStart?: () => void;
  onUploadSuccess?: (result: UploadResult) => void;
  onUploadError?: (error: string) => void;
  /** Override the handleUpload URL (defaults to /api/upload). */
  handleUploadUrl?: string;
  /** Label shown on the trigger button. */
  buttonLabel?: string;
  /** Show the file input inline vs. as a button. */
  variant?: "button" | "inline";
  className?: string;
};

export function FileUploader({
  accept,
  maxSizeBytes = 150 * 1024 * 1024,
  uploadPathname,
  allowedContentTypes,
  clientPayload,
  onUploadStart,
  onUploadSuccess,
  onUploadError,
  handleUploadUrl = "/api/upload",
  buttonLabel = "Upload file",
  variant = "button",
  className,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (file.size > maxSizeBytes) {
        const msg = `File too large (max ${(maxSizeBytes / 1024 / 1024).toFixed(0)}MB)`;
        setError(msg);
        onUploadError?.(msg);
        return;
      }

      setProgress(0);
      setError(null);
      setResult(null);
      setUploading(true);
      onUploadStart?.();

      const pathname = uploadPathname.endsWith("/")
        ? uploadPathname + file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
        : uploadPathname;

      try {
        const blobResult = await upload(pathname, file, {
          access: "public",
          handleUploadUrl,
          multipart: file.size > 5 * 1024 * 1024,
          ...(allowedContentTypes ? { headers: { "x-upload-allowed-types": allowedContentTypes.join(",") } } : {}),
          clientPayload: clientPayload ? JSON.stringify(clientPayload) : undefined,
          onUploadProgress: (progressEvent) => {
            setProgress(Math.round(progressEvent.percentage));
          },
        });

        const uploadResult: UploadResult = {
          url: blobResult.url,
          downloadUrl: blobResult.downloadUrl,
          pathname: blobResult.pathname,
          contentType: blobResult.contentType,
          contentDisposition: blobResult.contentDisposition,
          fileName: file.name,
          fileSize: file.size,
        };

        setResult(uploadResult);
        onUploadSuccess?.(uploadResult);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload failed";
        setError(msg);
        onUploadError?.(msg);
      } finally {
        setUploading(false);
      }
    },
    [
      maxSizeBytes,
      uploadPathname,
      handleUploadUrl,
      allowedContentTypes,
      clientPayload,
      onUploadStart,
      onUploadSuccess,
      onUploadError,
    ],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        void handleFile(file);
      }
      e.target.value = "";
    },
    [handleFile],
  );

  const progressBar = (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-[#0e6b36] transition-[width] duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );

  if (variant === "inline") {
    return (
      <div className={cx("flex flex-col gap-2", className)}>
        <label
          htmlFor={inputId}
          className={cx(
            "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 p-6 transition hover:border-[#0e6b36]/40 hover:bg-white/[0.02]",
            uploading && "pointer-events-none opacity-60",
          )}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleInputChange}
            disabled={uploading}
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="size-5 animate-spin rounded-full border-2 border-white/20 border-t-[#0e6b36]" />
              <p className="text-sm text-white/70">Uploading… {progress}%</p>
              <div className="w-full max-w-xs">{progressBar}</div>
            </div>
          ) : result ? (
            <div className="flex flex-col items-center gap-1 text-center">
              <svg className="size-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium text-emerald-300">Upload complete</p>
              <p className="mt-1 max-w-full truncate text-xs text-white/45">{result.pathname}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1 text-center">
              <svg className="size-8 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              <p className="text-sm text-white/70">Drop a file here or click to browse</p>
              <p className="text-xs text-white/40">Max {(maxSizeBytes / 1024 / 1024).toFixed(0)}MB</p>
            </div>
          )}
        </label>
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className={cx("flex flex-col gap-2", className)}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleInputChange}
        disabled={uploading}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={cx(
          "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
          uploading
            ? "cursor-not-allowed bg-white/5 text-white/40"
            : result
              ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
              : "border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white",
        )}
      >
        {uploading ? (
          <>
            <div className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-[#0e6b36]" />
            {progress}%
          </>
        ) : result ? (
          <>
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Replace file
          </>
        ) : (
          <>
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            {buttonLabel}
          </>
        )}
      </button>
      {uploading && <div className="w-full">{progressBar}</div>}
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}
