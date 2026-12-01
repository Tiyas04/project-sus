import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { submissionReviewSchema } from "@/lib/validation/forms";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { verifyAndPublishSubmission } from "@/lib/server/cms-repository";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const json = await request.json();
    const parsed = submissionReviewSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid verification payload." },
        { status: 400 },
      );
    }

    const res = await verifyAndPublishSubmission(
      id,
      parsed.data.action,
      actor.id,
      parsed.data.reviewerNote,
    );

    if (res.error || !res.submission) {
      return NextResponse.json(
        { error: res.error || "Verification failed." },
        { status: 400 },
      );
    }

    if (res.publishedTag) {
      revalidateTag(res.publishedTag, "max");
    }
    revalidatePath("/");
    revalidatePath("/achievements");
    revalidatePath("/campus");
    revalidatePath("/news");

    return NextResponse.json({ submission: res.submission });
  } catch {
    return NextResponse.json({ error: "Unable to process verification." }, { status: 500 });
  }
}
