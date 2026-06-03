import { LogoutButton } from "@/components/auth-buttons";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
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
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-2 text-zinc-600">
              Signed in as <span className="font-medium text-zinc-900">{user.email}</span>
            </p>
          </div>
          <LogoutButton />
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-medium">Next steps</h2>
          <p className="text-zinc-700">
            Upload photos, generate layouts, and export your album from here.
          </p>
        </section>

        <Link href="/" className="text-sm text-zinc-600 underline-offset-4 hover:underline">
          Back to home
        </Link>
      </main>
    </div>
  );
}
