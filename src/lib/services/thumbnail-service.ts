import sharp from "sharp";
import { uploadThumbnail } from "@/lib/storage/minio";

const THUMBNAIL_WIDTH = 400;
const THUMBNAIL_HEIGHT = 300;

// Supported image types for thumbnail generation
const SUPPORTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

/**
 * Generate a thumbnail for an image file
 */
export async function generateImageThumbnail(
  fileBuffer: Buffer,
  resourceId: string,
  mimeType: string
): Promise<string | null> {
  try {
    // Check if the image type is supported
    if (!SUPPORTED_IMAGE_TYPES.includes(mimeType)) {
      console.log(`Unsupported image type for thumbnail: ${mimeType}`);
      return null;
    }

    // For SVG, we need to convert to raster first
    if (mimeType === "image/svg+xml") {
      const thumbnailBuffer = await sharp(fileBuffer)
        .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, {
          fit: "cover",
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        })
        .webp({ quality: 80 })
        .toBuffer();

      return uploadThumbnail(thumbnailBuffer, resourceId);
    }

    // For other image types
    const thumbnailBuffer = await sharp(fileBuffer)
      .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, {
        fit: "cover",
        position: "center",
      })
      .webp({ quality: 80 })
      .toBuffer();

    return uploadThumbnail(thumbnailBuffer, resourceId);
  } catch (error) {
    console.error("Error generating image thumbnail:", error);
    return null;
  }
}

/**
 * Generate a thumbnail based on file type
 * For PDFs, we use a placeholder approach (client-side rendering)
 * For images, we generate actual thumbnails
 */
export async function generateThumbnail(
  fileBuffer: Buffer,
  resourceId: string,
  mimeType: string,
  resourceType: string
): Promise<string | null> {
  // Only generate thumbnails for images
  if (resourceType === "IMAGE") {
    return generateImageThumbnail(fileBuffer, resourceId, mimeType);
  }

  // For other types (DOCUMENT, VIDEO, AUDIO), we use type-specific placeholders
  // The frontend will handle displaying appropriate icons
  return null;
}

/**
 * Get a placeholder thumbnail URL based on resource type
 */
export function getPlaceholderThumbnail(resourceType: string): string {
  // Return a data URI or path to a placeholder image
  // The frontend can use type-specific icons instead
  const placeholders: Record<string, string> = {
    DOCUMENT: "/placeholders/document.svg",
    VIDEO: "/placeholders/video.svg",
    AUDIO: "/placeholders/audio.svg",
    ARTICLE: "/placeholders/article.svg",
    EXTERNAL: "/placeholders/link.svg",
  };

  return placeholders[resourceType] || "/placeholders/file.svg";
}
