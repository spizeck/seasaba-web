import Image from "next/image";
import Link from "next/link";
import { createMetadata } from "@/lib/metadata";
import {
  IMAGE_ATTRIBUTIONS,
  ORIGINAL_PHOTOGRAPHY_LICENSE_ANCHOR,
  PHOTOGRAPHY_USAGE_PERMISSIONS_ANCHOR,
  type ImageAttribution,
} from "@/data/image-attribution";

export const metadata = createMetadata({
  title: "Homepage Photography Credits",
  description: "Verified attribution records and usage permissions for selected photography used on the Sea Saba homepage.",
  path: "/photography-credits",
});

export default function PhotographyCreditsPage() {
  const images = Object.values(IMAGE_ATTRIBUTIONS) as ImageAttribution[];

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Homepage Photography Credits
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
        Verified attribution records for selected homepage photography. Dates, locations, and source links are shown only where verified. This is not a complete inventory of every photograph used on the homepage or elsewhere on the website.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => (
          <figure key={image.imageUrl} className="overflow-hidden rounded-2xl border border-border/50 bg-card">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={image.imageUrl}
                alt={image.description}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
            <figcaption className="space-y-1 p-4 text-sm">
              <p className="font-medium text-foreground">{image.description}</p>
              {image.photographer && (
                <p className="text-muted-foreground">Photographer: {image.photographer}</p>
              )}
              {image.dateTaken && (
                <p className="text-muted-foreground">Date: {image.dateTaken}</p>
              )}
              {image.location && (
                <p className="text-muted-foreground">Location: {image.location}</p>
              )}
              {image.sourceUrl && (
                <p>
                  <a
                    href={image.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline underline-offset-4"
                  >
                    View source photograph
                  </a>
                </p>
              )}
            </figcaption>
          </figure>
        ))}
      </div>

      <section
        id={PHOTOGRAPHY_USAGE_PERMISSIONS_ANCHOR}
        className="mt-12 max-w-3xl scroll-mt-32"
      >
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Photography Usage and Permissions
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          The photographs featured on this website include original photography by Chad Nuttall and photography commissioned by Saba Tourism.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Sea Saba has written authorization to use photography by Candice Landau and Chris Kurzatkowski as an authorized tourism partner on Saba.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          All photographs remain subject to their respective copyright and licensing arrangements. Permission granted to Sea Saba does not extend to third parties.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          For image usage or reproduction requests, please{" "}
          <Link
            href="/contact"
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            contact Sea Saba
          </Link>
          . Where necessary, we will direct inquiries to the appropriate rights holder.
        </p>
      </section>

      <section
        id={ORIGINAL_PHOTOGRAPHY_LICENSE_ANCHOR}
        className="mt-12 max-w-3xl scroll-mt-32"
      >
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Original Photography by Chad Nuttall
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          All rights reserved.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Photographs may be viewed on the Sea Saba website for personal and informational purposes.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Reproduction, redistribution, publication, modification, commercial use or use in promotional materials requires prior written permission from the copyright holder, except where permitted by applicable law.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Photography credits must be retained when permission to use an image is granted, unless otherwise agreed in writing.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Licensing and reproduction requests may be submitted through{" "}
          <Link
            href="/contact"
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Sea Saba&apos;s contact page
          </Link>
          .
        </p>
      </section>
    </>
  );
}
