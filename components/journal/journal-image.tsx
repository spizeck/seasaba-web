import Image from "next/image";

/** CMS image renderer. seasaba.app proxy images use next/image; other approved external URLs use a plain responsive image because arbitrary CMS hosts cannot be predeclared in next.config. */
export function JournalImage({
  url,
  alt,
  priority = false,
  sizes,
  className,
}: {
  url: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  if (url.startsWith("https://seasaba.app/api/public/v1/article-images/")) {
    return <Image src={url} alt={alt} fill priority={priority} sizes={sizes} className={className} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={`absolute inset-0 h-full w-full ${className ?? ""}`} loading={priority ? "eager" : "lazy"} />;
}
