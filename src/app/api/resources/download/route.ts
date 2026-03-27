import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { ResourceService } from "@/lib/services/resources/resource-service";
import { getFileStream } from "@/lib/storage/minio";
import { Readable } from "stream";
import { validateSearchParams } from "@/lib/validations";
import { downloadQuerySchema } from "@/lib/validations/schemas";

// GET /api/resources/download?token=xxx - Download file with masked link
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Validate query params with Zod
    const queryValidation = validateSearchParams(searchParams, downloadQuerySchema);

    if ('error' in queryValidation) {
      return queryValidation.error;
    }

    const { token } = queryValidation.data;

    // Get headers for tracking
    const headersList = await headers();
    const ipAddress = headersList.get("x-forwarded-for") || headersList.get("x-real-ip") || undefined;
    const userAgent = headersList.get("user-agent") || undefined;

    // Validate token and get resource
    const resource = await ResourceService.validateDownloadToken(token, ipAddress, userAgent);

    if (!resource) {
      return NextResponse.json({ error: "Invalid or expired download token" }, { status: 404 });
    }

    if (!resource.filePath) {
      return NextResponse.json({ error: "No file associated with this resource" }, { status: 404 });
    }

    // Get file from MinIO
    const fileStream = await getFileStream(resource.filePath);

    if (!fileStream) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Convert Node.js stream to Web ReadableStream
    const readableStream = new ReadableStream({
      start(controller) {
        fileStream.on("data", (chunk: Buffer) => {
          controller.enqueue(chunk);
        });
        fileStream.on("end", () => {
          controller.close();
        });
        fileStream.on("error", (error: Error) => {
          controller.error(error);
        });
      },
    });

    // Return file with proper headers (filename masked, original shown in Content-Disposition)
    return new NextResponse(readableStream, {
      headers: {
        "Content-Type": resource.fileType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${resource.fileName || "download"}"`,
        "Content-Length": resource.fileSize?.toString() || "",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Error downloading resource:", error);
    return NextResponse.json({ error: "Failed to download resource" }, { status: 500 });
  }
}
