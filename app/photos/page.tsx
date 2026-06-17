import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function PhotosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 text-zinc-900">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Photos</h1>
          <p className="mt-2 text-zinc-600">Upload and browse the photos saved in your private Supabase storage folder.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/photos/upload"
            className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Upload photos
          </Link>
          <Link
            href="/photos/gallery"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            View gallery
          </Link>
        </div>
      </main>
    </div>
  );
}
