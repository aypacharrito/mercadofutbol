/** Jersey photos ship in two small sizes plus the original, so no server has to resize them. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith("/products") || width > 640) return src;
  return `/sized/${width > 320 ? 640 : 320}${src}`;
}
