import { NextResponse } from "next/server";
import { getAdminOrNull } from "@/lib/auth/admin";
import { getServiceClient } from "@/lib/supabase/service";
import { z } from "zod";

const patchSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  premium_only: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  if (!(await getAdminOrNull())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const service = getServiceClient();
  if (!service) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  const j = await req.json().catch(() => ({}));
  const p = patchSchema.safeParse(j);
  if (!p.success) {
    return NextResponse.json({ error: p.error.flatten() }, { status: 400 });
  }
  const { error } = await service
    .from("categories")
    .update(p.data)
    .eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  if (!(await getAdminOrNull())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const service = getServiceClient();
  if (!service) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  const { error } = await service.from("categories").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
