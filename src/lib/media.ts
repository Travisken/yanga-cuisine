/**
 * For videos hosted on Cloudinary, asks Cloudinary for the best format and quality for the visitor.
 * Any other URL is returned unchanged.
 */
export function optimizedVideoUrl(src: string): string {
  const marker = "/video/upload/";
  if (!src.startsWith("https://res.cloudinary.com/")) return src;
  const at = src.indexOf(marker);
  if (at === -1) return src;
  return `${src.slice(0, at + marker.length)}f_auto,q_auto/${src.slice(at + marker.length)}`;
}
