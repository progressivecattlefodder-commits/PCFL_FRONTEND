import assert from 'node:assert/strict';
import { test } from 'node:test';
import { imagekitSrcSet, imagekitUrl } from './imagekit-url.ts';

test('requests a small ImageKit variant without changing the saved URL', () => {
  const source = 'https://ik.imagekit.io/demo/pcfl/product/photo.jpg?version=1';
  const transformed = new URL(imagekitUrl(source, 128, 55));
  assert.equal(transformed.searchParams.get('tr'), 'w-128,q-55,f-auto');
  assert.equal(transformed.searchParams.get('version'), '1');
  assert.equal(source, 'https://ik.imagekit.io/demo/pcfl/product/photo.jpg?version=1');
});

test('leaves other URLs, animated GIFs, and existing transformations alone', () => {
  assert.equal(imagekitUrl('/images/local.jpg', 128), '/images/local.jpg');
  assert.equal(imagekitUrl('blob:preview', 128), 'blob:preview');
  assert.equal(imagekitUrl('https://example.com/photo.jpg', 128), 'https://example.com/photo.jpg');
  const gif = 'https://ik.imagekit.io/demo/animated.gif';
  assert.equal(imagekitUrl(gif, 128), gif);
  const existing = 'https://ik.imagekit.io/demo/photo.jpg?tr=w-200';
  assert.equal(imagekitUrl(existing, 128), existing);
});

test('offers responsive ImageKit widths only for transformable sources', () => {
  const source = 'https://ik.imagekit.io/demo/photo.jpg?version=2';
  const candidates = imagekitSrcSet(source, [320, 640], 60);
  assert.equal(candidates, `${imagekitUrl(source, 320, 60)} 320w, ${imagekitUrl(source, 640, 60)} 640w`);
  assert.equal(imagekitSrcSet('/images/local.jpg', [320, 640]), undefined);
  assert.equal(imagekitSrcSet('https://ik.imagekit.io/demo/photo.jpg?tr=w-100', [320, 640]), undefined);
});
