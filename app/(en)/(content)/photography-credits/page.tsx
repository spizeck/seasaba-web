import Image from "next/image";
import Link from "next/link";
import { createMetadata } from "@/lib/metadata";
import { ImageObjectsJsonLd } from "@/components/structured-data";
import {
  IMAGE_ATTRIBUTIONS,
  ORIGINAL_PHOTOGRAPHY_LICENSE_ANCHOR,
  PHOTOGRAPHY_USAGE_PERMISSIONS_ANCHOR,
  type ImageAttribution,
} from "@/data/image-attribution";

export const metadata = createMetadata({
  title: "Photography Credits",
  description:
    "Sitewide photography attribution and licensing register for photographs used across the Sea Saba website.",
  path: "/photography-credits",
});

function photographerLabel(image: ImageAttribution): string {
  return image.photographer ?? "Photographer not yet verified";
}

function UsageLinks({ image }: { image: ImageAttribution }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="text-muted-foreground">Appears on:</span>
      {image.usage.map((use) => (
        <Link
          key={`${use.href}-${use.label}`}
          href={use.href}
          className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring"
        >
          {use.label}
        </Link>
      ))}
    </div>
  );
}

function PhotographyCard({ image }: { image: ImageAttribution }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border/50 bg-card">
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={image.imageUrl}
          alt={image.description}
          fill
          loading="lazy"
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <figcaption className="space-y-2 p-4 text-sm">
        <p className="font-medium text-foreground">{image.description}</p>
        <p className="text-muted-foreground">Photographer: {photographerLabel(image)}</p>
        {image.dateTaken && <p className="text-muted-foreground">Date: {image.dateTaken}</p>}
        {image.location && <p className="text-muted-foreground">Location: {image.location}</p>}
        {image.license && (
          <p className="text-muted-foreground">
            License:{" "}
            <Link
              href={image.license}
              className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring"
            >
              Original photography license
            </Link>
          </p>
        )}
        {image.rightsStatus === "tourism-confirmation-pending" && (
          <p className="text-muted-foreground">
            Used with Sea Saba&apos;s written tourism-partner authorization. Public license terms are pending confirmation by Saba Tourism.
          </p>
        )}
        {image.rightsStatus === "unresolved" && (
          <p className="text-muted-foreground">Copyright and licensing status under review.</p>
        )}
        {image.sourceUrl && (
          <p>
            <a
              href={image.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring"
            >
              View verified source photograph
            </a>
          </p>
        )}
        <UsageLinks image={image} />
      </figcaption>
    </figure>
  );
}

function PhotographyGroup({
  id,
  title,
  description,
  images,
}: {
  id: string;
  title: string;
  description: string;
  images: ImageAttribution[];
}) {
  if (images.length === 0) return null;

  return (
    <section id={id} className="mt-12 scroll-mt-32">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
        {description}
      </p>
      <details open className="mt-6">
        <summary className="w-fit cursor-pointer rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-ring">
          Show or collapse {images.length} photographs in this group
        </summary>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <PhotographyCard key={image.imageUrl} image={image} />
          ))}
        </div>
      </details>
    </section>
  );
}

export default function PhotographyCreditsPage() {
  const images = Object.values(IMAGE_ATTRIBUTIONS) as ImageAttribution[];
  const chadImages = images.filter((image) => image.photographer === "Chad Nuttall");
  const candiceImages = images.filter((image) => image.photographer === "Candice Landau");
  const chrisImages = images.filter((image) => image.photographer === "Chris Kurzatkowski");
  const unresolvedImages = images.filter((image) => !image.photographer);

  return (
    <>
      <ImageObjectsJsonLd images={images} />

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Photography Credits
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
        This register covers the unique photographs currently used across the public Sea Saba website. Repeated uses of the same photograph share one attribution record. Dates, locations, licensing details, and source links are shown only where verified.
      </p>
      <nav aria-label="Photography credit sections" className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <a href="#chad-nuttall-photography" className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring">Chad Nuttall</a>
        <a href="#candice-landau-photography" className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring">Candice Landau</a>
        <a href="#chris-kurzatkowski-photography" className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring">Chris Kurzatkowski</a>
        <a href="#attribution-under-review" className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring">Attribution under review</a>
        <a href={`#${PHOTOGRAPHY_USAGE_PERMISSIONS_ANCHOR}`} className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring">Usage permissions</a>
      </nav>

      <PhotographyGroup
        id="chad-nuttall-photography"
        title="Original photography by Chad Nuttall"
        description="Photographs verified as Chad Nuttall originals through embedded copyright metadata, owner confirmation, and matching portfolio source photographs. These photographs are governed by the original photography license below."
        images={chadImages}
      />
      <PhotographyGroup
        id="candice-landau-photography"
        title="Photography by Candice Landau"
        description="Photographs commissioned by Saba Tourism and used by Sea Saba with written tourism-partner authorization. Public licensing terms are pending Saba Tourism confirmation and are therefore not asserted here."
        images={candiceImages}
      />
      <PhotographyGroup
        id="chris-kurzatkowski-photography"
        title="Photography by Chris Kurzatkowski"
        description="Photographs commissioned by Saba Tourism and verified against Chris Kurzatkowski's public Saba portfolio. Sea Saba uses these photographs with written tourism-partner authorization. Public licensing terms are pending Saba Tourism confirmation."
        images={chrisImages}
      />
      <PhotographyGroup
        id="attribution-under-review"
        title="Photography attribution under review"
        description="These photographs are actively used on the website, but the photographer or copyright holder has not yet been verified. No ownership claim is made for these images. Sea Saba is reviewing them with the site owner and relevant contributors."
        images={unresolvedImages}
      />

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
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring"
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
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-ring"
          >
            Sea Saba&apos;s contact page
          </Link>
          .
        </p>
      </section>
    </>
  );
}
