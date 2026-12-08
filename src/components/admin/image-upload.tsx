"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

const LIMITS = { image: 8 * 1024 * 1024, video: 60 * 1024 * 1024 } as const;

interface SignatureResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
}

function upload(file: File, kind: "image" | "video", sig: SignatureResponse, onProgress: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", sig.apiKey);
    body.append("timestamp", String(sig.timestamp));
    body.append("signature", sig.signature);
    body.append("folder", sig.folder);
    body.append("allowed_formats", sig.allowedFormats);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/${kind}/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText) as { secure_url?: string; error?: { message?: string } };
        if (xhr.status === 200 && res.secure_url) resolve(res.secure_url);
        else reject(new Error(res.error?.message ?? "Upload failed"));
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error while uploading"));
    xhr.send(body);
  });
}

interface ImageUploadProps {
  value: string;
  alt: string;
  onChange: (url: string) => void;
  folder?: "products" | "categories" | "homepage" | "gallery" | "testimonials" | "announcements";
  kind?: "image" | "video";
  inputId?: string;
}

export function ImageUpload({ value, alt, onChange, folder = "products", kind = "image", inputId = "image-upload" }: ImageUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    const okType = kind === "video" ? /^video\/(mp4|webm|quicktime)$/ : /^image\/(jpeg|png|webp|avif)$/;
    if (!okType.test(file.type)) return setError(kind === "video" ? "Use an MP4, WebM or MOV video." : "Use a JPG, PNG, WebP or AVIF image.");
    if (file.size > LIMITS[kind]) return setError(`The file is larger than ${LIMITS[kind] / 1024 / 1024} MB.`);

    setProgress(0);
    try {
      const res = await fetch("/api/admin/upload-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder, kind }),
      });
      if (res.status === 503) throw new Error("Image uploads are not set up yet. Add the Cloudinary keys to .env.local.");
      if (!res.ok) throw new Error("You do not have permission to upload images.");
      const sig = (await res.json()) as SignatureResponse;
      onChange(await upload(file, kind, sig, setProgress));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative flex aspect-[4/3] max-w-sm items-center justify-center overflow-hidden rounded-sm border border-dashed border-line bg-alt">
        {value && kind === "video" ? (
          <video src={value} controls muted preload="metadata" className="size-full object-cover" />
        ) : value ? (
          <Image src={value} alt={alt || "Preview"} fill sizes="24rem" className="object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-sm text-muted">
            <ImagePlus className="size-6" aria-hidden />
            {kind === "video" ? "No video yet" : "No image yet"}
          </span>
        )}
        {progress !== null && (
          <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 text-center text-xs text-white" role="status">
            Uploading {progress}%
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept={kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp,image/avif"}
          className="sr-only"
          id={inputId}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <label htmlFor={inputId} className="cursor-pointer rounded-sm border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-alt">
          {value ? `Replace ${kind}` : `Upload ${kind}`}
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} className="flex items-center gap-1.5 rounded-sm px-3 py-2.5 text-sm text-error hover:bg-alt">
            <Trash2 className="size-4" aria-hidden /> Remove
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
    </div>
  );
}
