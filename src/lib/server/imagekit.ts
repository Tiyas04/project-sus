import "server-only";

export interface ImageKitUploadResult {
  url: string;
  fileId: string;
  thumbnailUrl?: string;
}

export function getImageKitConfig(): {
  privateKey?: string;
  urlEndpoint?: string;
} {
  return {
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint:
      process.env.IMAGEKIT_URL_ENDPOINT || process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT,
  };
}

export function isImageKitConfigured(): boolean {
  const { privateKey, urlEndpoint } = getImageKitConfig();
  return Boolean(
    privateKey &&
      urlEndpoint &&
      urlEndpoint.startsWith("http") &&
      !privateKey.includes("your-imagekit"),
  );
}

export async function uploadImageToImageKit(input: {
  bytes: Uint8Array;
  fileName: string;
  folder: string;
  contentType: string;
}): Promise<{ data: ImageKitUploadResult | null; error?: string }> {
  const { privateKey } = getImageKitConfig();
  if (!privateKey || !isImageKitConfigured()) {
    return {
      data: null,
      error:
        "ImageKit is not configured. Add IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT to .env.",
    };
  }

  try {
    const body = new FormData();
    const copy = new Uint8Array(input.bytes.byteLength);
    copy.set(input.bytes);
    const blob = new Blob([copy.buffer], { type: input.contentType });
    body.append("file", blob, input.fileName);
    body.append("fileName", input.fileName);
    body.append("folder", `/ece-rnc/${input.folder || "general"}`);
    body.append("useUniqueFileName", "true");

    const auth = Buffer.from(`${privateKey}:`).toString("base64");
    const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
      },
      body,
    });

    const json = (await response.json()) as {
      url?: string;
      fileId?: string;
      thumbnailUrl?: string;
      message?: string;
    };

    if (!response.ok || !json.url || !json.fileId) {
      return {
        data: null,
        error: json.message || `ImageKit upload failed (${response.status}).`,
      };
    }

    return {
      data: {
        url: json.url,
        fileId: json.fileId,
        thumbnailUrl: json.thumbnailUrl,
      },
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "ImageKit upload request failed.",
    };
  }
}
