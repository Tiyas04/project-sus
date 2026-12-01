import { NextResponse } from "next/server";
import { accessRequestSchema } from "@/lib/validation/forms";
import { createEditorialAccessRequest } from "@/lib/server/cms-repository";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = accessRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request details." },
        { status: 400 },
      );
    }

    const result = await createEditorialAccessRequest(parsed.data);
    if (!result.user) {
      return NextResponse.json(
        { error: result.error || "Unable to submit access request." },
        { status: result.statusCode || 400 },
      );
    }

    return NextResponse.json(
      {
        user: result.user,
        message:
          "Your editorial access request has been submitted. You can sign in once an Admin approves it.",
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process login access request." },
      { status: 500 },
    );
  }
}
