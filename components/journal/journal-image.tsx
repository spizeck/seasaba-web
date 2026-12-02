/** CMS image renderer. Images are loaded directly from the API-approved URL so unpublished media cannot remain publicly retrievable through the Next.js image optimizer cache. */
export function JournalImage({
  url,
  alt,
  priority = false,
  className,
}: {
  url: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={`absolute inset-0 h-full w-full ${className ?? ""}`} loading={priority ? "eager" : "lazy"} />;
}
