import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compressImageForUpload } from './image-compression.ts';
import { uploadImageKit } from './imagekit-upload.ts';

const auth = {
  upload_url: 'https://upload.imagekit.io/api/v1/files/upload',
  public_key: 'public_test', token: 'token', expire: 123456,
  signature: 'signature', folder: '/pcfl/product/', use_unique_file_name: true,
};

test('keeps GIF files intact and enforces their upload limit', async () => {
  const gif = new File(['GIF89a'], 'animated.gif', { type: 'image/gif' });
  assert.equal(await compressImageForUpload(gif), gif);
  const oversizedGif = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.gif', { type: 'image/gif' });
  await assert.rejects(compressImageForUpload(oversizedGif), /GIFs must be 5 MB or smaller/);
});

test('converts a gallery PNG to a smaller WebP with the right upload name', async () => {
  const original = new File([new Uint8Array(2000)], 'gallery.photo.png', { type: 'image/png' });
  const compressed = new File([new Uint8Array(500)], 'gallery.photo.png', { type: 'image/webp' });
  const result = await compressImageForUpload(original, async (file, options) => {
    assert.equal(file, original);
    assert.equal(options.fileType, 'image/webp');
    assert.equal(options.maxSizeMB, 0.6);
    assert.equal(options.maxWidthOrHeight, 1600);
    return compressed;
  });
  assert.equal(result.name, 'gallery.photo.webp');
  assert.equal(result.type, 'image/webp');
  assert.equal(result.size, 500);
});

test('keeps an already smaller image instead of uploading a larger conversion', async () => {
  const original = new File(['small'], 'small.webp', { type: 'image/webp' });
  const result = await compressImageForUpload(original, async () =>
    new File([new Uint8Array(100)], 'small.webp', { type: 'image/webp' }));
  assert.equal(result, original);
});

test('does not request upload authorization when compression fails', async () => {
  const original = new File(['photo'], 'photo.png', { type: 'image/png' });
  const client = { async post() { assert.fail('upload auth should not be requested'); } };
  await assert.rejects(
    uploadImageKit(client, 'gallery', original, async () => {
      assert.fail('the original should not be uploaded');
    }, async () => { throw new Error('Could not compress the image.'); }),
    /Could not compress the image/,
  );
});

test('authorizes, uploads, and returns the ImageKit URL without a details GET', async () => {
  const calls = [];
  const client = {
    async post(path) {
      calls.push(['auth', path]);
      return { data: { success: true, data: auth } };
    },
  };
  const file = new File(['photo'], 'photo.png', { type: 'image/png' });
  const upload = async (url, options) => {
    calls.push(['upload', url]);
    assert.equal(options.method, 'POST');
    assert.equal(options.body.get('file'), compressed);
    assert.equal(options.body.get('fileName'), 'photo.webp');
    assert.equal(options.body.get('publicKey'), auth.public_key);
    assert.equal(options.body.get('token'), auth.token);
    assert.equal(options.body.get('expire'), String(auth.expire));
    assert.equal(options.body.get('signature'), auth.signature);
    assert.equal(options.body.get('folder'), auth.folder);
    assert.equal(options.body.get('useUniqueFileName'), 'true');
    return new Response(JSON.stringify({
      fileId: 'file_123', url: 'https://ik.imagekit.io/demo/pcfl/product/photo.png',
      filePath: '/pcfl/product/photo.png', fileType: 'image',
    }), { status: 200 });
  };

  const compressed = new File(['tiny'], 'photo.webp', { type: 'image/webp' });
  const result = await uploadImageKit(client, 'product', file, upload, async (selected) => {
    assert.equal(selected, file);
    return compressed;
  });
  assert.deepEqual(result, { fileId: 'file_123', url: 'https://ik.imagekit.io/demo/pcfl/product/photo.png' });
  assert.deepEqual(calls, [
    ['auth', '/api/admin/imagekit/product/upload-auth'],
    ['upload', auth.upload_url],
  ]);
});

test('rejects an upload rejected by ImageKit', async () => {
  const client = {
    async post() { return { data: { success: true, data: auth } }; },
  };
  const file = new File(['photo'], 'photo.png', { type: 'image/png' });
  await assert.rejects(
    uploadImageKit(client, 'product', file, async () => new Response(null, { status: 403 }), async (selected) => selected),
    /ImageKit rejected the image \(403\)/,
  );
});

test('rejects a response without an image URL in the requested area', async () => {
  const client = { async post() { return { data: { success: true, data: auth } }; } };
  const file = new File(['photo'], 'photo.png', { type: 'image/png' });
  await assert.rejects(
    uploadImageKit(client, 'product', file, async () => new Response(JSON.stringify({
      fileId: 'file_123', url: 'https://ik.imagekit.io/demo/other/photo.png',
      filePath: '/other/photo.png', fileType: 'image',
    }), { status: 200 }), async (selected) => selected),
    /valid image URL for this area/,
  );
});
