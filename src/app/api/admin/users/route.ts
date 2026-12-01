import { NextResponse } from "next/server";
import { studentBodyUserSchema } from "@/lib/validation/forms";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import {
  createStudentBodyUser,
  listEditorialUsers,
} from "@/lib/server/cms-repository";

export async function GET() {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 });
  }

  const users = await listEditorialUsers();
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json(
      { error: "Only an Admin can create Student Body accounts." },
      { status: 403 },
    );
  }

  try {
    const json = await request.json();
    const parsed = studentBodyUserSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid user payload." },
        { status: 400 },
      );
    }

    const result = await createStudentBodyUser({
      ...parsed.data,
      createdByAdminId: actor.id,
    });

    if (!result.user) {
      return NextResponse.json(
        { error: result.error || "Unable to create Student Body account." },
        { status: 400 },
      );
    }

    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }
}
