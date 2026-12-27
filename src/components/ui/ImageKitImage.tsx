import type { ImgHTMLAttributes } from 'react';
import { imagekitSrcSet, imagekitUrl } from '@/lib/imagekit-url';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  src: string;
  widths: readonly number[];
  quality?: number;
  fill?: boolean;
  priority?: boolean;
};

export default function ImageKitImage({ src, widths, quality = 65, fill, priority, style, ...props }: Props) {
  const srcSet = imagekitSrcSet(src, widths, quality);

  // ImageKit performs the resizing; Next's global unoptimized setting does not generate srcset.
  // eslint-disable-next-line @next/next/no-img-element
  return <img
    {...props}
    src={srcSet ? imagekitUrl(src, widths[0], quality) : src}
    srcSet={srcSet}
    loading={priority ? 'eager' : props.loading ?? 'lazy'}
    fetchPriority={priority ? 'high' : props.fetchPriority}
    style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style } : style}
  />;
}
