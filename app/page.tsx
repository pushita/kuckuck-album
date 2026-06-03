import { LoginButton, LogoutButton } from "@/components/auth-buttons";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

type HomeProps = {
  searchParams: Promise<{ error?: string }>;
};

const errorMessages: Record<string, string> = {
  login_failed: "Login could not be started. Please try again.",
  missing_code: "Google callback is missing a code. Please retry login.",
  auth_callback_failed: "Login callback failed. Please try again.",
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const error = params.error ? errorMessages[params.error] : null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 text-zinc-900">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <h1 className="text-3xl font-semibold tracking-tight">Kuckuck Album</h1>
        <p className="text-zinc-600">
          Build your printable family photo album: Google login, photo upload,
          AI-assisted layout, and PDF export.
        </p>

        <section className="space-y-3">
          <h2 className="text-lg font-medium">Project Milestones</h2>
          <ol className="list-decimal space-y-2 pl-5 text-zinc-700">
            <li>Connect Supabase auth (Google OAuth).</li>
            <li>Upload photos to Supabase storage.</li>
            <li>Generate layout proposals with Claude API.</li>
            <li>Render printable pages and export to PDF.</li>
          </ol>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-medium">This Week</h2>
          <p className="text-zinc-700">
            Finish Supabase + Google OAuth setup, then test sign in below.
          </p>
        </section>

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <section className="space-y-3">
          <h2 className="text-lg font-medium">Authentication</h2>
          {user ? (
            <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm text-zinc-700">
                Logged in as <span className="font-medium">{user.email}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
                >
                  Go to dashboard
                </Link>
                <LogoutButton />
              </div>
            </div>
          ) : (
            <LoginButton />
          )}
        </section>
      </main>
    </div>
  );
}
