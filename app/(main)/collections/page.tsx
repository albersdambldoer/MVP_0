import { CollectionsBrowser } from "@/components/collections/CollectionsBrowser";
import { getServerAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collections",
  description: "Browse curated ambient video collections",
};

export default async function CollectionsPage() {
  const auth = await getServerAuth();
  const plan = auth?.profile?.plan ?? "free";
  return <CollectionsBrowser userPlan={plan} />;
}
