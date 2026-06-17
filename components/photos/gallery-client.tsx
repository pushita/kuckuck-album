"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import PhotoCard from "@/components/photos/photo-card";
import Link from "next/link";

type Photo = {
  name: string;
  url: string | null;
};

type PhotoGalleryClientProps = {
  photos: Photo[];
  userId: string;
};

const bucketName = "kuckuck_photos";

export default function PhotoGalleryClient({ photos, userId }: PhotoGalleryClientProps) {
  const [selectedPhotos, setSelectedPhotos] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [galleryPhotos, setGalleryPhotos] = useState<Photo[]>(photos);
  const [status, setStatus] = useState<string | null>(null);

  const toggleSelect = (photoName: string) => {
    setSelectedPhotos((prev) => {
      const next = new Set(prev);
      if (next.has(photoName)) {
        next.delete(photoName);
      } else {
        next.add(photoName);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedPhotos.size === galleryPhotos.length) {
      setSelectedPhotos(new Set());
    } else {
      setSelectedPhotos(new Set(galleryPhotos.map((p) => p.name)));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedPhotos.size === 0) return;

    const confirmed = confirm(
      `Delete ${selectedPhotos.size} photo${selectedPhotos.size !== 1 ? "s" : ""}? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(true);
    setStatus("Deleting photos...");

    try {
      const supabase = createClient();
      const deletePromises = Array.from(selectedPhotos).map(async (photoName) => {
        const { error } = await supabase.storage
          .from(bucketName)
          .remove([`${userId}/${photoName}`]);

        if (error) {
          throw error;
        }
      });

      await Promise.all(deletePromises);

      setGalleryPhotos((prev) =>
        prev.filter((photo) => !selectedPhotos.has(photo.name))
      );
      setSelectedPhotos(new Set());
      setStatus("Photos deleted successfully.");
    } catch (error) {
      console.error(error);
      setStatus("Failed to delete photos. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My Photo Gallery</h1>
          <p className="mt-2 text-zinc-600">Only images uploaded under your account are shown here.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/photos/upload"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Upload more photos
          </Link>
          <Link href="/dashboard" className="text-sm text-zinc-600 underline-offset-4 hover:underline">
            Back to dashboard
          </Link>
        </div>
      </div>

      {galleryPhotos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-12 text-center">
          <p className="text-zinc-600">You don't have any uploaded photos yet.</p>
          <Link
            href="/photos/upload"
            className="mt-4 inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Upload your first photo
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
              >
                {selectedPhotos.size === galleryPhotos.length ? "Deselect all" : "Select all"}
              </button>
              {selectedPhotos.size > 0 && (
                <span className="text-sm text-zinc-600">
                  {selectedPhotos.size} selected
                </span>
              )}
            </div>

            {selectedPhotos.size > 0 && (
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={deleting}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400"
              >
                {deleting ? "Deleting…" : `Delete selected (${selectedPhotos.size})`}
              </button>
            )}
          </div>

          {status && (
            <p className={`text-sm ${status.includes("Failed") ? "text-red-600" : "text-zinc-600"}`}>
              {status}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryPhotos.map((photo) => (
              <PhotoCard
                key={photo.name}
                name={photo.name}
                imageUrl={photo.url}
                isSelectable={true}
                isSelected={selectedPhotos.has(photo.name)}
                onToggleSelect={toggleSelect}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
