import { NextResponse } from "next/server";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { getSupabaseAdmin } from "@/lib/server/supabase";

type UserAdminAction = "approve" | "reject" | "suspend" | "activate";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    action?: UserAdminAction;
    isActive?: boolean;
  };

  // Strictly prevent altering admin accounts via API (admin role managed only in database)
  const { data: target } = await supabase
    .from("editorial_users")
    .select("id, role")
    .eq("id", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  if (target.role === "admin") {
    return NextResponse.json(
      { error: "Admin accounts can only be modified directly in the database." },
      { status: 403 },
    );
  }

  let updates: Record<string, unknown> | null = null;
  if (body.action === "approve") {
    updates = {
      approval_status: "approved",
      is_active: true,
      approved_by: actor.id,
      approved_at: new Date().toISOString(),
    };
  } else if (body.action === "reject") {
    updates = {
      approval_status: "rejected",
      is_active: false,
      approved_by: actor.id,
      approved_at: new Date().toISOString(),
    };
  } else if (body.action === "suspend" || body.isActive === false) {
    updates = { is_active: false };
  } else if (body.action === "activate" || body.isActive === true) {
    updates = { approval_status: "approved", is_active: true };
  }

  if (!updates) {
    return NextResponse.json(
      { error: "Provide action ('approve' | 'reject' | 'suspend' | 'activate') or isActive." },
      { status: 400 },
    );
  }

  const { data: updated, error } = await supabase
    .from("editorial_users")
    .update(updates)
    .eq("id", id)
    .select(
      "id, name, email, affiliation, role, approval_status, request_note, is_active, created_at",
    )
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message || "Update failed." }, { status: 500 });
  }

  return NextResponse.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      affiliation: updated.affiliation,
      role: "student_body",
      approvalStatus: updated.approval_status ?? "approved",
      requestNote: updated.request_note ?? undefined,
      isActive: updated.is_active,
      createdAt: updated.created_at,
    },
  });
}
