import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedTeamUser } from "@/lib/server/jwt-auth";
import { isImageKitConfigured, uploadImageToImageKit } from "@/lib/server/imagekit";
import { getSupabaseAdmin } from "@/lib/server/supabase";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);
const ALLOWED_PDF_TYPE = "application/pdf";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_PDF_BYTES = 25 * 1024 * 1024;

type StorageProvider = "supabase" | "imagekit" | "both";

export async function POST(request: Request) {
  const actor = await getAuthenticatedTeamUser();
  if (!actor) {
    return NextResponse.json(
      { error: "Approved Admin or Editorial Team sign-in required to upload files." },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "");
    const requestedProvider = String(formData.get("provider") || "both").toLowerCase();
    const provider: StorageProvider =
      requestedProvider === "supabase" ||
      requestedProvider === "imagekit" ||
      requestedProvider === "both"
        ? requestedProvider
        : "both";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const isPdf = file.type === ALLOWED_PDF_TYPE;
    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);

    if (!isPdf && !isImage) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PNG, JPG, WEBP, SVG, or PDF." },
        { status: 400 },
      );
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Images must be under 8 MB." }, { status: 400 });
    }
    if (isPdf && file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: "PDF editions must be under 25 MB." }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext =
      file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
      (isPdf ? "pdf" : "png");
    const uniqueFileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const bucket = isPdf ? "ece-rnc-issues" : "ece-rnc-media";
    const objectPath = `${folder || "uploads"}/${uniqueFileName}`;

    // PDFs always live in Supabase Storage bucket 'ece-rnc-issues'
    if (isPdf || provider === "supabase") {
      const supabase = getSupabaseAdmin();
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase Storage is not configured in .env." },
          { status: 503 },
        );
      }
      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(objectPath, bytes, { contentType: file.type, upsert: false });
      if (uploadErr) {
        return NextResponse.json({ error: uploadErr.message }, { status: 500 });
      }
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(objectPath);
      return NextResponse.json(
        {
          url: pub.publicUrl,
          bucketUrl: pub.publicUrl,
          provider: "supabase",
          bucket,
          path: objectPath,
        },
        { status: 201 },
      );
    }

    // ImageKit only
    if (provider === "imagekit") {
      const ik = await uploadImageToImageKit({
        bytes,
        fileName: uniqueFileName,
        folder: folder || "uploads",
        contentType: file.type,
      });
      if (!ik.data) {
        return NextResponse.json({ error: ik.error || "ImageKit upload failed." }, { status: 503 });
      }
      return NextResponse.json(
        {
          url: ik.data.url,
          imagekitUrl: ik.data.url,
          fileId: ik.data.fileId,
          provider: "imagekit",
        },
        { status: 201 },
      );
    }

    // Dual mode ('both'): upload to Supabase Bucket + ImageKit CDN
    const supabase = getSupabaseAdmin();
    let bucketUrl: string | undefined;
    let bucketError: string | undefined;

    if (supabase) {
      const { error: uploadErr } = await supabase.storage
        .from("ece-rnc-media")
        .upload(objectPath, bytes, { contentType: file.type, upsert: false });
      if (uploadErr) {
        bucketError = uploadErr.message;
      } else {
        bucketUrl = supabase.storage.from("ece-rnc-media").getPublicUrl(objectPath).data
          .publicUrl;
      }
    } else {
      bucketError = "Supabase Storage not configured.";
    }

    let imagekitUrl: string | undefined;
    let imagekitError: string | undefined;

    if (isImageKitConfigured()) {
      const ik = await uploadImageToImageKit({
        bytes,
        fileName: uniqueFileName,
        folder: folder || "uploads",
        contentType: file.type,
      });
      if (ik.data) {
        imagekitUrl = ik.data.url;
      } else {
        imagekitError = ik.error;
      }
    } else {
      imagekitError = "ImageKit keys not set in .env (using Supabase Bucket URL).";
    }

    const primaryUrl = imagekitUrl || bucketUrl;
    if (!primaryUrl) {
      return NextResponse.json(
        { error: bucketError || imagekitError || "Both storage providers failed." },
        { status: 500 },
      );
    }

    const warnings = [
      bucketError ? `Supabase Bucket: ${bucketError}` : null,
      imagekitError ? `ImageKit: ${imagekitError}` : null,
    ].filter(Boolean);

    return NextResponse.json(
      {
        url: primaryUrl,
        bucketUrl,
        imagekitUrl,
        provider: bucketUrl && imagekitUrl ? "both" : imagekitUrl ? "imagekit" : "supabase",
        bucket: bucketUrl ? "ece-rnc-media" : undefined,
        path: bucketUrl ? objectPath : undefined,
        warning: warnings.length > 0 ? warnings.join(" | ") : undefined,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
