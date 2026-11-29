import { getImage } from 'astro:assets';

/**
 * Optimized WebP URL for an imported image, for use in CSS custom properties (background images).
 * Never upscales: width is capped at the source width.
 */
export async function bgUrl(src: ImageMetadata, width: number = src.width, quality = 80): Promise<string> {
  const img = await getImage({ src, width: Math.min(width, src.width), format: 'webp', quality });
  return img.src;
}

export const cssUrl = (url: string) => `url('${url}')`;
