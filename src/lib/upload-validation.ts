const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_GIF_BYTES = 5 * 1024 * 1024;

export function getImageUploadError(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return 'Choose a JPEG, PNG, WebP, or GIF image.';
  }
  if (file.size > (file.type.toLowerCase() === 'image/gif' ? MAX_GIF_BYTES : MAX_IMAGE_BYTES)) {
    return file.type.toLowerCase() === 'image/gif'
      ? 'GIFs must be 5 MB or smaller.'
      : 'Images must be 20 MB or smaller before compression.';
  }
  return null;
}
