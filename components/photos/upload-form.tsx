"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const bucketName = "kuckuck_photos";

type FileWithPreview = {
  file: File;
  preview: string;
};

export default function PhotoUploadForm({ userId }: { userId: string }) {
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  const isHeicFile = (file: File): boolean => {
    const heicExtensions = [".heic", ".heif"];
    return heicExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    // Check for HEIC files and reject them with clear message
    const heicFiles = Array.from(files).filter((f) => isHeicFile(f));
    if (heicFiles.length > 0) {
      setStatus(
        `HEIC format not supported. Please convert ${heicFiles.length === 1 ? "this file" : "these files"} to JPEG on your device first.`
      );
      return;
    }

    const newFiles: FileWithPreview[] = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedFiles((prev) => [...prev, ...newFiles]);
    setStatus(null);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (selectedFiles.length === 0) {
      setStatus("Please choose at least one photo to upload.");
      return;
    }

    setUploading(true);
    setStatus("Uploading photos...");

    try {
      const supabase = createClient();
      const uploadPromises = selectedFiles.map(async ({ file }) => {
        const safeName = file.name.replace(/\s+/g, "-");
        const filePath = `${userId}/${Date.now()}-${safeName}`;

        const { error } = await supabase.storage
          .from(bucketName)
          .upload(filePath, file, { cacheControl: "3600", upsert: false });

        if (error) {
          throw error;
        }

        return filePath;
      });

      await Promise.all(uploadPromises);
      
      // Cleanup previews
      selectedFiles.forEach(({ preview }) => URL.revokeObjectURL(preview));
      
      setStatus("Upload complete! Redirecting to gallery...");
      setSelectedFiles([]);
      router.push("/photos/gallery");
    } catch (error) {
      console.error(error);
      setStatus("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 text-zinc-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Upload Photos</h1>
          <p className="mt-2 text-zinc-600">Select images and upload them directly to your private Supabase storage folder.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Select photos</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm text-zinc-900 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-zinc-900"
            />
          </label>

          {selectedFiles.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-700">{selectedFiles.length} photo{selectedFiles.length !== 1 ? "s" : ""} selected</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {selectedFiles.map((item, index) => (
                  <div key={index} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                    <img src={item.preview} alt={item.file.name} className="h-40 w-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/40">
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(index)}
                        className="opacity-0 transition group-hover:opacity-100 inline-flex items-center justify-center rounded-full bg-white p-2 text-zinc-900 hover:bg-zinc-100"
                        title="Remove from selection"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <div className="border-t border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600 truncate">
                      {item.file.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || selectedFiles.length === 0}
            className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
          >
            {uploading ? "Uploading…" : "Upload photos"}
          </button>

          {status ? <p className="text-sm text-zinc-600">{status}</p> : null}
        </form>
      </main>
    </div>
  );
}
