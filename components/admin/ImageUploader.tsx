"use client";

import { useState } from "react";
import Image from "next/image";
import { uploadImage } from "@/lib/cloudinary";

export default function ImageUploader({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err: any) {
      setError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      {value ? (
        <div className="relative w-full aspect-[16/9] rounded-md overflow-hidden border border-border mb-2 bg-border">
          <Image src={value} alt="Cover" fill className="object-cover" sizes="600px" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded hover:bg-black/80"
          >
            Remove
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full aspect-[16/9] rounded-md border-2 border-dashed border-border text-ink-muted cursor-pointer hover:border-accent hover:text-accent transition-colors">
          <span className="text-sm font-medium">{uploading ? "Uploading…" : "Click to upload an image"}</span>
          <span className="text-xs mt-1">JPG, PNG, or WebP</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
        </label>
      )}
      {error && <p className="text-sm text-danger mt-1">{error}</p>}
    </div>
  );
}
