import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/sessionUser";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const user = await getSessionUser();
        if (!user) throw new Error("Unauthorized");

        if (!process.env.BLOB_READ_WRITE_TOKEN) {
          throw new Error("Blob storage not configured");
        }

        let allowedContentTypes: string[] | undefined;
        let maximumSizeInBytes: number | undefined = 150 * 1024 * 1024;

        if (clientPayload) {
          try {
            const payload = JSON.parse(clientPayload);
            if (Array.isArray(payload.allowedContentTypes)) {
              allowedContentTypes = payload.allowedContentTypes;
            }
            if (typeof payload.maxSizeBytes === "number") {
              maximumSizeInBytes = payload.maxSizeBytes;
            }
          } catch {
            // ignore invalid JSON payload
          }
        }

        return {
          allowedContentTypes,
          maximumSizeInBytes,
          tokenPayload: JSON.stringify({ userId: user.id, pathname }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        try {
          const parsed = tokenPayload ? JSON.parse(tokenPayload) : {};
          if (parsed.userId && parsed.pathname) {
            console.log(`Upload complete: user=${parsed.userId} path=${parsed.pathname} url=${blob.url}`);
          }
        } catch {
          console.error("Failed to process upload completion");
        }
      },
    });

    if (result.type === "blob.generate-client-token") {
      return NextResponse.json({ clientToken: result.clientToken });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
