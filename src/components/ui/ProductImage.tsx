import { Package } from 'lucide-react';
import ImageKitImage from '@/components/ui/ImageKitImage';

type Props = {
  src?: string;
  alt: string;
  widths: readonly number[];
  quality: number;
  sizes: string;
  priority?: boolean;
  className?: string;
};

export default function ProductImage({ src, alt, widths, quality, sizes, priority, className }: Props) {
  if (!src?.trim()) {
    return (
      <div role="img" aria-label={`${alt} image unavailable`} className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
        <Package aria-hidden="true" className="h-12 w-12" />
      </div>
    );
  }

  return <ImageKitImage src={src} widths={widths} quality={quality} alt={alt} fill priority={priority} sizes={sizes} className={className} />;
}
