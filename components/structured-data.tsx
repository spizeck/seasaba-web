import { isValidElement, type ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
export { JsonLd, BreadcrumbListJsonLd } from "@/components/json-ld";
import {
  SITE_NAME,
  SITE_URL,
  SITE_DESCRIPTION,
  CONTACT,
  OG_IMAGE,
  SOCIAL_LINKS,
} from "@/lib/constants";
import { FACILITY_ACCREDITATIONS, FACILITY_DIRECTORY_URL, OPERATIONS } from "@/data/operations";
import { formatImageCaption, imageCreditText, type ImageAttribution } from "@/data/image-attribution";
import {
  teamMemberDisplayName,
  teamMemberEntityId,
  teamMemberProfileUrl,
  type ProfiledTeamMember,
} from "@/data/team";

/** Stable entity identifier — lets other schema nodes reference the business. */
export const BUSINESS_ID = `${SITE_URL}/#business`;

/**
 * Flatten a rendered answer (strings, interpolated values, nested elements
 * like <Link>) into the plain text schema.org expects for e.g.
 * FAQPage.acceptedAnswer.text. Keeps JSON-LD derived from the same copy the
 * visitor reads — no duplicated plain-text answers that can drift.
 */
export function jsxToText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(jsxToText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return jsxToText(node.props.children);
  }
  return "";
}


/** schema.org ImageObject derived from the canonical photography register. */
export function imageObjectJsonLd(image: ImageAttribution): Record<string, unknown> {
  return {
    "@type": "ImageObject",
    "@id": `${SITE_URL}${image.imageUrl}#image`,
    contentUrl: `${SITE_URL}${image.imageUrl}`,
    name: image.description,
    description: image.description,
    caption: formatImageCaption(image),
    creditText: imageCreditText(image),
    creator: image.photographer
      ? { "@type": "Person", name: image.photographer, url: image.photographerUrl }
      : undefined,
    copyrightHolder: image.copyrightHolder
      ? { "@type": "Person", name: image.copyrightHolder }
      : undefined,
    copyrightNotice: image.copyrightNotice,
    license: image.license ? `${SITE_URL}${image.license}` : undefined,
    acquireLicensePage: image.acquireLicensePage
      ? `${SITE_URL}${image.acquireLicensePage}`
      : undefined,
    dateCreated: image.dateTaken,
    sameAs: image.sourceUrl,
    contentLocation: image.location
      ? { "@type": "Place", name: image.location }
      : undefined,
  };
}

/** Emit ImageObject nodes only for photographs actually rendered by the page. */
export function ImageObjectsJsonLd({ images }: { images: ImageAttribution[] }) {
  if (images.length === 0) return null;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": images.map(imageObjectJsonLd),
      }}
    />
  );
}

interface WebPageJsonLdOptions {
  path: `/${string}` | "/";
  name: string;
  description: string;
  author: Record<string, unknown>;
  /** Genuine substantive content revision date; do not derive from build time. */
  dateModified?: string;
  /** Stable fragment identifier of a separately emitted primary entity. */
  mainEntityId?: string;
}

/** schema.org WebPage identity for a substantive informational page. */
export function webPageJsonLd({
  path,
  name,
  description,
  author,
  dateModified,
  mainEntityId,
}: WebPageJsonLdOptions): Record<string, unknown> {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en",
    author,
    publisher: { "@id": BUSINESS_ID },
    about: { "@id": BUSINESS_ID },
    dateModified,
    ...(mainEntityId && { mainEntity: { "@id": mainEntityId } }),
  };
}

/** schema.org Person derived from the canonical staff record. */
export function personJsonLd(member: ProfiledTeamMember): Record<string, unknown> {
  return {
    "@type": "Person",
    "@id": teamMemberEntityId(member),
    name: teamMemberDisplayName(member),
    jobTitle: member.title,
    description: member.bio,
    url: teamMemberProfileUrl(member),
    ...(member.image && { image: `${SITE_URL}${member.image}` }),
    worksFor: { "@id": BUSINESS_ID },
    ...(member.externalLinks?.length && {
      sameAs: member.externalLinks.map((link) => link.href),
    }),
    ...(member.languages && { knowsLanguage: member.languages }),
    ...(member.knowsAbout?.length && { knowsAbout: member.knowsAbout }),
    ...(member.credentials?.length && {
      hasCredential: member.credentials.map((credential) => ({
        "@type": "EducationalOccupationalCredential",
        name: credential.title,
        credentialCategory:
          credential.category === "professional" || credential.category === "specialty"
            ? "Professional certification"
            : "Diver certification",
        recognizedBy: {
          "@type": "Organization",
          name:
            credential.issuingOrganization === "SDI"
              ? "Scuba Diving International"
              : "Technical Diving International",
        },
        url: credential.verificationUrl.startsWith("/")
          ? `${SITE_URL}${credential.verificationUrl}`
          : credential.verificationUrl,
      })),
    }),
  };
}

export function LocalBusinessJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "SportsActivityLocation"],
    "@id": BUSINESS_ID,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    telephone: CONTACT.phoneRaw,
    email: CONTACT.email,
    foundingDate: `${OPERATIONS.establishedYear}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.address.streetAddress,
      addressLocality: CONTACT.address.addressLocality,
      addressRegion: CONTACT.address.addressRegion,
      addressCountry: CONTACT.address.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 17.63,
      longitude: -63.24,
    },
    priceRange: "$$",
    knowsAbout: [
      "Scuba diving in Saba",
      "Diver training",
      "Saba National Marine Park",
      "Technical diving",
      "Saba travel planning",
    ],
    image: `${SITE_URL}${OG_IMAGE.url}`,
    sameAs: [...SOCIAL_LINKS.map((link) => link.href), FACILITY_DIRECTORY_URL],
    hasCredential: FACILITY_ACCREDITATIONS.map((accreditation) => ({
      "@type": "EducationalOccupationalCredential",
      name: `${accreditation.shortName} ${accreditation.designation}`,
      credentialCategory: "Facility accreditation",
      recognizedBy: {
        "@type": "Organization",
        name: accreditation.organization,
      },
      ...(accreditation.shortName !== "First Response"
        ? { url: FACILITY_DIRECTORY_URL }
        : {}),
    })),
  };

  return <JsonLd data={jsonLd} />;
}
