import { NextResponse } from "next/server";
import { getBackendDiagnostics } from "@/lib/server/diagnostics";

export async function GET() {
  const diagnostics = await getBackendDiagnostics();
  return NextResponse.json(diagnostics, { status: diagnostics.ok ? 200 : 503 });
}
