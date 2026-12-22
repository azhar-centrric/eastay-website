"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { CircleAlert, FileText, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUploadField({
  label,
  hint,
  accept,
  required,
  file,
  error,
  onChange,
}: {
  label: string;
  hint: string;
  accept: string;
  required?: boolean;
  file?: File;
  error?: string;
  onChange: (file: File | undefined) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const previewUrl = useMemo(() => {
    if (!file || !file.type.startsWith("image/")) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clear = () => {
    if (inputRef.current) inputRef.current.value = "";
    onChange(undefined);
  };

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-xs font-bold text-ink">
        {label}
        {required && <span aria-hidden className="ml-0.5 text-eastay">*</span>}
      </label>

      {!file ? (
        <label
          htmlFor={inputId}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-mint/40 px-4 py-6 text-center transition-colors hover:border-eastay hover:bg-mint/70",
            error ? "border-red-700" : "border-line",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white text-eastay shadow-xs">
            <Upload className="size-4" aria-hidden />
          </span>
          <span className="mt-2.5 text-sm font-bold text-ink">Click to upload</span>
          <span className="mt-0.5 text-xs text-muted">{hint}</span>
        </label>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-mint/40 p-3">
          <div className="flex min-w-0 items-center gap-3">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt={`${label} preview`} className="size-14 shrink-0 rounded-xl border border-line object-cover" />
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-eastay">
                <FileText className="size-6" aria-hidden />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">{file.name}</p>
              <p className="text-xs text-muted">{formatBytes(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clear}
            aria-label={`Remove ${label}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:border-red-300 hover:text-red-700"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Remove
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0])}
      />

      {error && (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
