import { compressImageForUpload } from './image-compression.ts';

export type ImageArea = 'gallery' | 'team-member' | 'board-member' | 'product' | 'hero';

type ApiClient = {
  post(url: string): Promise<{ data: unknown }>;
};

type ApiEnvelope = { data?: unknown };
type UploadAuth = {
  upload_url?: string;
  public_key?: string;
  token?: string;
  expire?: number;
  signature?: string;
  folder?: string;
  use_unique_file_name?: boolean;
};

function dataOf(response: unknown): unknown {
  if (!response || typeof response !== 'object') return undefined;
  return (response as ApiEnvelope).data;
}

export async function uploadImageKit(
  client: ApiClient,
  area: ImageArea,
  file: File,
  upload: typeof fetch = fetch,
  compress: typeof compressImageForUpload = compressImageForUpload,
): Promise<{ fileId: string; url: string }> {
  const uploadFile = await compress(file);
  // Nest's response interceptor converts field names to snake_case.
  const authResponse = await client.post(`/api/admin/imagekit/${area}/upload-auth`);
  const auth = dataOf(authResponse.data) as UploadAuth | undefined;
  if (!auth?.upload_url || !auth.public_key || !auth.token || !auth.expire || !auth.signature || !auth.folder) {
    throw new Error('The server did not provide ImageKit upload authorization.');
  }

  const form = new FormData();
  form.set('file', uploadFile);
  form.set('fileName', uploadFile.name);
  form.set('publicKey', auth.public_key);
  form.set('token', auth.token);
  form.set('expire', String(auth.expire));
  form.set('signature', auth.signature);
  form.set('folder', auth.folder);
  form.set('useUniqueFileName', String(auth.use_unique_file_name ?? true));

  let uploadResponse: Response;
  try {
    uploadResponse = await upload(auth.upload_url, { method: 'POST', body: form });
  } catch {
    throw new Error('Could not connect to ImageKit. Please try again.');
  }
  if (!uploadResponse.ok) throw new Error(`ImageKit rejected the image (${uploadResponse.status}).`);

  let uploaded: unknown;
  try {
    uploaded = await uploadResponse.json();
  } catch {
    throw new Error('ImageKit returned an invalid response.');
  }
  const result = uploaded && typeof uploaded === 'object' ? uploaded : null;
  const fileId = result && 'fileId' in result ? result.fileId : undefined;
  if (typeof fileId !== 'string' || !fileId) throw new Error('ImageKit did not return a file ID.');
  const url = result && 'url' in result ? result.url : undefined;
  const filePath = result && 'filePath' in result ? result.filePath : undefined;
  const fileType = result && 'fileType' in result ? result.fileType : undefined;
  if (typeof url !== 'string' || !url.startsWith('https://') ||
      (typeof filePath === 'string' && !filePath.startsWith(auth.folder)) ||
      (typeof fileType === 'string' && fileType !== 'image')) {
    throw new Error('ImageKit did not return a valid image URL for this area.');
  }
  return { fileId, url };
}

