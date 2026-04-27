import { ModerationQueue } from "@/components/admin/ModerationQueue";
import { getPendingVideos } from "@/lib/data/admin-moderation";

export const metadata = {
  title: "Moderation",
};

export default async function ModerationPage() {
  const pending = await getPendingVideos();
  return <ModerationQueue initial={pending} />;
}
