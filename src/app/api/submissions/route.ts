import { NextResponse } from "next/server";
import { unverifiedSubmissionSchema } from "@/lib/validation/forms";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import {
  createUnverifiedSubmission,
  listAllSubmissions,
} from "@/lib/server/cms-repository";

export async function GET() {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json(
      { error: "Admin or Student Body login required to view unverified submissions." },
      { status: 401 },
    );
  }

  const submissions = await listAllSubmissions();
  return NextResponse.json({ submissions });
}

// Public endpoint: anyone can nominate an achievement or write a draft/report/news without signing in.
// All submissions enter 'Unverified' status and never show publicly until verified.
export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = unverifiedSubmissionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission details." },
        { status: 400 },
      );
    }

    const result = await createUnverifiedSubmission(parsed.data);
    if (!result.data) {
      return NextResponse.json(
        { error: result.error || "Unable to store unverified submission." },
        { status: 503 },
      );
    }

    return NextResponse.json({ submission: result.data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit draft." }, { status: 500 });
  }
}
