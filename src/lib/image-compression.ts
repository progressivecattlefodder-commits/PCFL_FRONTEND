import imageCompression from 'browser-image-compression';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const WEBP_TARGET_MB = 0.6;

function webpName(name: string): string {
  return `${name.replace(/\.[^.]+$/, '')}.webp`;
}

/** Prepare a selected image for every ImageKit upload. GIFs stay untouched so animations survive. */
export async function compressImageForUpload(
  file: File,
  compress: typeof imageCompression = imageCompression,
): Promise<File> {
  if (file.type === 'image/gif') {
    if (file.size > MAX_UPLOAD_BYTES) throw new Error('GIFs must be 5 MB or smaller.');
    return file;
  }

  let compressed: File;
  try {
    compressed = await compress(file, {
      // Re-encoding PNG and JPEG as WebP is where most photo uploads save space.
      fileType: 'image/webp',
      maxSizeMB: WEBP_TARGET_MB,
      maxWidthOrHeight: 1600,
      initialQuality: 0.8,
      maxIteration: 12,
      useWebWorker: false,
    });
  } catch {
    throw new Error('Could not compress the image. Try another image or a smaller file.');
  }

  const converted = compressed.type === 'image/webp'
    ? new File([compressed], webpName(file.name), { type: 'image/webp', lastModified: file.lastModified })
    : compressed;
  const uploadFile = converted.size < file.size ? converted : file;
  if (uploadFile.size > MAX_UPLOAD_BYTES) {
    throw new Error('The compressed image is still over 5 MB. Try a smaller image.');
  }
  return uploadFile;
}
