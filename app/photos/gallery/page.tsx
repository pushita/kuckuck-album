import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PhotoGalleryClient from "@/components/photos/gallery-client";

const bucketName = "kuckuck_photos";

export default async function PhotoGalleryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: files, error } = await supabase.storage.from(bucketName).list(user.id, {
    limit: 200,
    offset: 0,
    sortBy: { column: "name", order: "desc" },
  });

  if (error) {
    throw new Error(`Failed to load photos: ${error.message}`);
  }

  const signedPhotos = await Promise.all(
    files.map(async (file) => {
      const { data } = await supabase.storage.from(bucketName).createSignedUrl(`${user.id}/${file.name}`, 60 * 60);
      return {
        name: file.name,
        url: data?.signedUrl ?? null,
      };
    }),
  );

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 text-zinc-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <PhotoGalleryClient photos={signedPhotos} userId={user.id} />
      </main>
    </div>
  );
}
