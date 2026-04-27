import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  type: z.enum(["issue", "category", "support"]),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
  video_id: z.string().min(1).max(200).optional().nullable(),
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const mapType = (t: string) =>
    t === "issue" ? "bug" : t === "category" ? "feature" : "other";

  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { error } = await supabase.from("feedback").insert({
      user_id: null,
      type: mapType(parsed.data.type),
      subject: parsed.data.subject,
      message: parsed.data.message,
      video_id: parsed.data.video_id ?? null,
      status: "open",
    });
    if (error) throw error;
  } catch {
    /* Table may not exist yet — still accept for UX */
  }

  return NextResponse.json({ ok: true });
}
