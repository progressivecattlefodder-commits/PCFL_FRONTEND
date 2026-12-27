/** Ask ImageKit for a display-sized variant while retaining the original URL in saved data. */
export function imagekitUrl(src: string | undefined, width: number, quality = 65): string {
  if (!src || src.startsWith('blob:') || src.startsWith('data:')) return src ?? '';
  try {
    const url = new URL(src);
    if (url.protocol !== 'https:' || url.pathname.toLowerCase().endsWith('.gif') ||
        !(url.hostname === 'imagekit.io' || url.hostname.endsWith('.imagekit.io')) ||
        url.pathname.includes('/tr:') || url.searchParams.has('tr')) return src;
    url.searchParams.set('tr', `w-${width},q-${quality},f-auto`);
    return url.toString();
  } catch {
    return src;
  }
}

/** Browser-selectable ImageKit widths; undefined keeps non-ImageKit images untouched. */
export function imagekitSrcSet(src: string, widths: readonly number[], quality = 65): string | undefined {
  if (imagekitUrl(src, widths[0], quality) === src) return undefined;
  return widths.map((width) => `${imagekitUrl(src, width, quality)} ${width}w`).join(', ');
}
