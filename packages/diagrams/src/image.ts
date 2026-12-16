/**
 * Resolves a photo path for an <image href>. The kit ships no photos; callers that
 * pass calibrated photos give a final URL, so this returns it unchanged.
 */
export function resolveImageUrl(src: string, _opts: { readonly width?: number } = {}): string {
  return src;
}
