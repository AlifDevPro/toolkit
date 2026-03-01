"use client";

import { useCallback, useRef } from "react";

interface PdfUploaderProps {
  onUpload: (file: File) => void;
  disabled?: boolean;
  label?: string;
}

export default function PdfUploader({
  onUpload,
  disabled = false,
  label = "Upload your PDF",
}: PdfUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file?.type === "application/pdf") {
        onUpload(file);
      }
    },
    [disabled, onUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add("border-primary", "bg-[var(--surface)]");
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-primary", "bg-[var(--surface)]");
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file?.type === "application/pdf") {
        onUpload(file);
      }
      e.target.value = "";
    },
    [onUpload]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border px-6 py-8 transition-colors ${
        disabled
          ? "cursor-not-allowed opacity-50"
          : "hover:border-[var(--primary-light)] hover:bg-[var(--surface)]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
        aria-label={label}
      />
      <p className="text-sm font-medium text-muted-foreground">
        {disabled ? "Generate cover page first" : label}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Drag and drop or click to select
      </p>
    </div>
  );
}
