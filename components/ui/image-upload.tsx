"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, Image as ImageIcon, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value: string[];                       // current uploaded URLs
  onChange: (urls: string[]) => void;    // called with new list
  maxImages?: number;
  disabled?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  maxImages = 4,
  disabled = false,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const upload = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      const available = maxImages - value.length;
      if (available <= 0) {
        setError(`Maximum ${maxImages} images allowed`);
        return;
      }

      const toUpload = fileArray.slice(0, available);
      setUploading(true);
      setError("");

      const results: string[] = [];
      for (const file of toUpload) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Upload failed");
          break;
        }
        results.push(json.url as string);
      }

      if (results.length > 0) onChange([...value, ...results]);
      setUploading(false);
    },
    [value, onChange, maxImages]
  );

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) upload(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) upload(e.dataTransfer.files);
  };

  const remove = (url: string) => onChange(value.filter((u) => u !== url));

  const canAdd = value.length < maxImages && !disabled;

  return (
    <div className="space-y-3">
      {/* Previews */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((url) => (
            <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="Food preview" className="w-full h-full object-cover" />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(url)}
                  className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center transition-opacity"
                  aria-label="Remove image"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      {canAdd && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl px-4 py-6 cursor-pointer transition-colors",
            dragOver
              ? "border-green-500 bg-green-50"
              : "border-gray-200 hover:border-green-400 hover:bg-gray-50",
            uploading && "pointer-events-none opacity-60"
          )}
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 text-green-500 animate-spin" />
              <p className="text-xs text-gray-500">Uploading…</p>
            </>
          ) : (
            <>
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                {value.length > 0 ? (
                  <ImageIcon className="w-5 h-5 text-gray-400" />
                ) : (
                  <Upload className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">
                  {value.length > 0 ? "Add more photos" : "Upload food photos"}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Drag & drop or click · JPEG, PNG, WebP · Max 5 MB each
                </p>
                <p className="text-xs text-gray-400">
                  {value.length}/{maxImages} uploaded
                </p>
              </div>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={handleFiles}
            disabled={uploading}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}
