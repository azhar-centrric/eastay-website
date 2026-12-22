"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { CircleAlert, Eraser, PenTool, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dual-mode resident signature: draw on canvas (mouse/touch) or upload an image file. */
export function SignaturePad({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (dataUrl: string) => void;
}) {
  const [mode, setMode] = useState<"draw" | "upload">("draw");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#12231B";
  }, [mode]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawing.current = true;
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onPointerUp = () => {
    if (!drawing.current || !canvasRef.current) return;
    drawing.current = false;
    onChange(canvasRef.current.toDataURL("image/png"));
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange("");
  };

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-ink">
          Resident signature <span aria-hidden className="text-eastay">*</span>
        </span>
        <div className="inline-flex rounded-full border border-line bg-mint/50 p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("draw");
              clearSignature();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors",
              mode === "draw" ? "bg-deep text-white" : "text-muted hover:text-ink",
            )}
          >
            <PenTool className="size-3" aria-hidden />
            Draw
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("upload");
              clearSignature();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors",
              mode === "upload" ? "bg-deep text-white" : "text-muted hover:text-ink",
            )}
          >
            <Upload className="size-3" aria-hidden />
            Upload image
          </button>
        </div>
      </div>

      {mode === "draw" ? (
        <div className={cn("relative overflow-hidden rounded-2xl border bg-white", error ? "border-red-700" : "border-line")}>
          <canvas
            ref={canvasRef}
            width={640}
            height={200}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="h-40 w-full touch-none cursor-crosshair"
            aria-label="Signature drawing pad"
          />
          {!value && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-medium text-muted/60">
              Sign inside this box
            </span>
          )}
          {value && (
            <button
              type="button"
              onClick={clearSignature}
              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-line bg-white/95 px-3 py-1 text-xs font-bold text-ink hover:bg-mint"
            >
              <Eraser className="size-3" aria-hidden />
              Clear
            </button>
          )}
        </div>
      ) : (
        <div className={cn("rounded-2xl border border-dashed bg-mint/40 p-5 text-center", error ? "border-red-700" : "border-line")}>
          {value ? (
            <div className="flex flex-col items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt="Uploaded signature" className="max-h-24 rounded-lg border border-line bg-white p-2 object-contain" />
              <button
                type="button"
                onClick={clearSignature}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-ink hover:bg-mint"
              >
                <Eraser className="size-3" aria-hidden />
                Remove
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center gap-1.5">
              <Upload className="size-5 text-eastay" aria-hidden />
              <span className="text-sm font-bold text-ink">Upload signature image</span>
              <span className="text-xs text-muted">PNG or JPG (max 2 MB)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
