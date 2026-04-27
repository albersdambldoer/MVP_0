import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileVideoSections } from "@/components/profile/ProfileVideoSections";
import { buttonVariants } from "@/components/ui/Button";
import { getServerAuth } from "@/lib/auth/session";
import {
  fetchMyProfileVideos,
  getDemoProfileVideoBuckets,
} from "@/lib/data/profile-videos";
import type { Profile } from "@/types";

export const metadata = {
  title: "Profile",
};

function missingSupabase() {
  return (
    !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function profileField(label: string, value: string | null | undefined) {
  const display = value?.trim() || "—";
  return (
    <div className="rounded-xl border border-border-default bg-bg-surface px-4 py-3">
      <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-text-pri">{display}</dd>
    </div>
  );
}

function AccountCard({
  profile,
  emailFallback,
  userId,
}: {
  profile: Profile | null;
  emailFallback: string;
  userId: string;
}) {
  const email = profile?.email ?? emailFallback;
  const displayName = profile?.display_name?.trim() || "—";
  const role = profile?.role ?? "viewer";
  const plan = profile?.plan ?? "free";
  const paypal = profile?.paypal_email;

  return (
    <section className="rounded-2xl border border-border-default bg-bg-subtle/30 p-6 md:p-8">
      <h2 className="font-display text-2xl font-light text-text-pri">Account</h2>
      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        {profileField("Display name", displayName === "—" ? null : displayName)}
        {profileField("Email", email)}
        {profileField("User ID", userId)}
        {profileField("Role", role)}
        {profileField("Plan", plan === "premium" ? "Premium" : "Free")}
        {profileField("PayPal (payouts)", paypal ?? null)}
      </dl>
    </section>
  );
}

export default async function ProfilePage() {
  const devDemo =
    process.env.NODE_ENV === "development" && missingSupabase();

  if (!devDemo) {
    const auth = await getServerAuth();
    if (!auth) redirect("/login?next=/profile");

    const buckets = await fetchMyProfileVideos(auth.user.id);
    const plan = auth.profile?.plan ?? "free";
    const emailFallback = auth.user.email ?? "";

    return (
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <div className="mb-12">
          <h1 className="font-display text-4xl font-light text-text-pri">Your profile</h1>
          <p className="mt-3 text-base text-text-sec">
            Account details and everything you have uploaded—live, in review, and rejected.
          </p>
        </div>

        <div className="space-y-12">
          <AccountCard
            profile={auth.profile}
            emailFallback={emailFallback}
            userId={auth.user.id}
          />
          <ProfileVideoSections buckets={buckets} userPlan={plan} />
        </div>

        <p className="mt-16 text-center text-sm text-text-ter">
          Need to change your plan?{" "}
          <Link href="/pricing" className="font-medium text-accent hover:underline">
            View pricing
          </Link>
        </p>
      </div>
    );
  }

  const buckets = getDemoProfileVideoBuckets("Dev preview");

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
      <div className="mb-6 rounded-xl border border-border-default bg-bg-subtle px-4 py-3 text-sm text-text-sec">
        <strong className="text-text-pri">Development mode:</strong> Supabase URL/anon key are not
        set. Showing a static account preview and sample video lists. With env vars and sign-in,
        this page loads your real profile and videos.
      </div>
      <div className="mb-12">
        <h1 className="font-display text-4xl font-light text-text-pri">Your profile</h1>
        <p className="mt-3 text-base text-text-sec">
          Account details and everything you have uploaded—live, in review, and rejected.
        </p>
      </div>

      <div className="space-y-12">
        <AccountCard
          profile={null}
          emailFallback="(sign in with Supabase to see your email)"
          userId="(not available in local preview)"
        />
        <ProfileVideoSections buckets={buckets} userPlan="free" />
      </div>

      <div className="mt-16 flex flex-wrap justify-center gap-4">
        <Link href="/login" className={buttonVariants({ variant: "primary", size: "md" })}>
          Sign in
        </Link>
        <Link href="/pricing" className={buttonVariants({ variant: "ghost", size: "md" })}>
          Pricing
        </Link>
      </div>
    </div>
  );
}
