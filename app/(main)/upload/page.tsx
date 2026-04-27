import { redirect } from "next/navigation";
import { UploadWizard } from "@/components/upload/UploadWizard";
import { getServerAuth } from "@/lib/auth/session";

export const metadata = {
  title: "Upload",
};

function missingSupabase() {
  return (
    !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export default async function UploadPage() {
  /** Local UI check without Supabase: `npm run dev` with no .env auth vars. */
  const devDemoUpload =
    process.env.NODE_ENV === "development" && missingSupabase();

  if (!devDemoUpload) {
    const auth = await getServerAuth();
    if (!auth) redirect("/login?next=/upload");

    const role = auth.profile?.role ?? "viewer";
    if (role !== "creator" && role !== "admin") {
      redirect("/pricing");
    }
  }

  return (
    <div className="mx-auto max-w-[720px] px-5 py-16 md:px-8">
      {devDemoUpload ? (
        <div className="mb-6 rounded-xl border border-border-default bg-bg-subtle px-4 py-3 text-sm text-text-sec">
          <strong className="text-text-pri">Development mode:</strong> Supabase URL/anon key are
          not set, so auth is skipped here only. Add env vars + log in with a{" "}
          <code className="text-xs">creator</code> or <code className="text-xs">admin</code>{" "}
          profile to match production behavior.
        </div>
      ) : null}
      <div className="mb-12 text-center md:text-left">
        <h1 className="font-display text-4xl font-light text-text-pri">Share your world</h1>
        <p className="mt-3 text-base text-text-sec">
          Upload calm scenes. We review every submission within 24 hours.
        </p>
      </div>
      <UploadWizard />
    </div>
  );
}
