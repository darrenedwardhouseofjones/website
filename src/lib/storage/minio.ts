import { Client, ItemBucketMetadata } from "minio";
import { Readable } from "stream";
import { randomUUID } from "crypto";

// MinIO Configuration
const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT?.replace("http://", "").replace(":9000", "") || "localhost",
  port: parseInt(process.env.MINIO_API_PORT || "9000"),
  useSSL: process.env.MINIO_ENDPOINT?.startsWith("https") || false,
  accessKey: process.env.MINIO_ROOT_USER || "minioadmin",
  secretKey: process.env.MINIO_ROOT_PASSWORD || "minioadmin123",
});

const BUCKET_NAME = "nwa-resources";

// Ensure bucket exists
export async function ensureBucket(): Promise<void> {
  const exists = await minioClient.bucketExists(BUCKET_NAME);
  if (!exists) {
    await minioClient.makeBucket(BUCKET_NAME, "us-east-1");
    // Set public policy for thumbnails only
    const publicPolicy = JSON.stringify({
      Version: "2012-10-17",
      Statement: [
        {
          Effect: "Allow",
          Principal: { AWS: ["*"] },
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${BUCKET_NAME}/thumbnails/*`],
        },
      ],
    });
    await minioClient.setBucketPolicy(BUCKET_NAME, publicPolicy);
  }
}

// Generate storage path
export function generateStoragePath(type: string, fileName: string): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const ext = fileName.split(".").pop() || "bin";
  const uuid = randomUUID();
  return `${type}/${year}/${month}/${uuid}.${ext}`;
}

// Upload file to MinIO
export interface UploadResult {
  path: string;
  size: number;
  mimeType: string;
}

export async function uploadFile(
  file: Buffer | Readable,
  fileName: string,
  mimeType: string,
  resourceType: string = "documents"
): Promise<UploadResult> {
  await ensureBucket();

  const filePath = generateStoragePath(resourceType, fileName);
  const size = file instanceof Buffer ? file.length : 0;

  const metadata: ItemBucketMetadata = {
    "Content-Type": mimeType,
    "x-amz-meta-original-filename": fileName,
    "x-amz-meta-uploaded-at": new Date().toISOString(),
  };

  await minioClient.putObject(BUCKET_NAME, filePath, file, size, metadata);

  return {
    path: filePath,
    size,
    mimeType,
  };
}

// Get file from MinIO (stream)
export async function getFileStream(filePath: string): Promise<Readable | null> {
  try {
    await minioClient.statObject(BUCKET_NAME, filePath);
    return minioClient.getObject(BUCKET_NAME, filePath);
  } catch {
    return null;
  }
}

// Get file stats
export async function getFileStats(
  filePath: string
): Promise<{ size: number; lastModified: Date; metaData: Record<string, string> } | null> {
  try {
    const stat = await minioClient.statObject(BUCKET_NAME, filePath);
    return {
      size: stat.size,
      lastModified: stat.lastModified,
      metaData: stat.metaData || {},
    };
  } catch {
    return null;
  }
}

// Delete file from MinIO
export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    await minioClient.removeObject(BUCKET_NAME, filePath);
    return true;
  } catch {
    return false;
  }
}

// Generate presigned URL for temporary access (7 days max)
export async function getPresignedUrl(filePath: string, expirySeconds: number = 3600): Promise<string> {
  return minioClient.presignedGetObject(BUCKET_NAME, filePath, expirySeconds);
}

// Upload thumbnail
export async function uploadThumbnail(
  thumbnailBuffer: Buffer,
  resourceId: string
): Promise<string> {
  await ensureBucket();

  const thumbnailPath = `thumbnails/${resourceId}.webp`;

  await minioClient.putObject(BUCKET_NAME, thumbnailPath, thumbnailBuffer, thumbnailBuffer.length, {
    "Content-Type": "image/webp",
  });

  return thumbnailPath;
}

// Get public URL for thumbnail
export function getThumbnailUrl(thumbnailPath: string): string {
  const endpoint = process.env.MINIO_ENDPOINT || "http://localhost:9000";
  return `${endpoint}/${BUCKET_NAME}/${thumbnailPath}`;
}

// List files in a directory
export async function listFiles(prefix: string): Promise<string[]> {
  const files: string[] = [];
  return new Promise((resolve, reject) => {
    const stream = minioClient.listObjects(BUCKET_NAME, prefix, true);
    stream.on("data", (obj) => {
      if (obj.name) files.push(obj.name);
    });
    stream.on("error", reject);
    stream.on("end", () => resolve(files));
  });
}

export { minioClient, BUCKET_NAME };
