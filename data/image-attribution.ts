/**
 * Verified public image attribution kept outside optimized image binaries.
 * One entry per unique photograph. Optional fields stay empty unless the owner,
 * source metadata, or a verified public source verifies them; never fill them
 * by inference.
 */
export interface ImageUsageLink {
  href: string;
  label: string;
}

export type PhotographyAttributionStatus = "confirmed" | "probable" | "unknown";
export type PhotographyRightsStatus =
  | "licensed-original"
  | "tourism-confirmation-pending"
  | "unresolved";
export type PhotographySourceType =
  | "staff-supplied"
  | "property-supplied"
  | "guest-supplied";

export interface ImageAttribution {
  description: string;
  photographer?: string;
  attributionStatus: PhotographyAttributionStatus;
  rightsStatus: PhotographyRightsStatus;
  dateTaken?: string;
  location?: string;
  copyrightHolder?: string;
  copyrightNotice?: string;
  /** Site-relative URL describing the usage rights for the photograph. */
  license?: string;
  /** Site-relative URL explaining how to request image usage permission. */
  acquireLicensePage?: string;
  /** Public page for a verified source photograph, when one exists. */
  sourceUrl?: string;
  /** Exact public credit when it differs from the photographer, such as a courtesy credit. */
  creditText?: string;
  /** Verified source category for photographs supplied through a person or organization. */
  sourceType?: PhotographySourceType;
  /** Public source description, shown only when verified by the owner or source. */
  sourceLabel?: string;
  /** Concise public rights note for owner-confirmed usage or source-supplied photography. */
  rightsNote?: string;
  /** Concise evidence record used for auditability and owner review. */
  evidence: string;
  /** Question the owner still needs to answer, when attribution is unresolved. */
  reviewQuestion?: string;
  /** Representative public pages where the photograph is used. */
  usage: ImageUsageLink[];
  imageUrl: string;
}

export const PHOTOGRAPHY_USAGE_PERMISSIONS_ANCHOR = "photography-usage-and-permissions";
export const PHOTOGRAPHY_USAGE_PERMISSIONS_PATH = `/photography-credits#${PHOTOGRAPHY_USAGE_PERMISSIONS_ANCHOR}`;
export const ORIGINAL_PHOTOGRAPHY_LICENSE_ANCHOR = "original-photography-license";
export const ORIGINAL_PHOTOGRAPHY_LICENSE_PATH = `/photography-credits#${ORIGINAL_PHOTOGRAPHY_LICENSE_ANCHOR}`;

const ACQUIRE_LICENSE_METADATA = {
  acquireLicensePage: PHOTOGRAPHY_USAGE_PERMISSIONS_PATH,
} as const;
const ORIGINAL_LICENSE_METADATA = {
  license: ORIGINAL_PHOTOGRAPHY_LICENSE_PATH,
} as const;
const CHRIS_PORTFOLIO = "https://www.chriskurzatkowski.com/clients/saba";

function chrisPortfolioImage(itemId: string): string {
  return `${CHRIS_PORTFOLIO}?itemId=${itemId}`;
}

interface AttributionInput {
  description: string;
  imageUrl: string;
  dateTaken?: string;
  location?: string;
  sourceUrl?: string;
  creditText?: string;
  sourceType?: PhotographySourceType;
  sourceLabel?: string;
  rightsNote?: string;
  evidence?: string;
  reviewQuestion?: string;
  usage: ImageUsageLink[];
}

const CHAD_EXIF_EVIDENCE =
  "Embedded Artist and Copyright metadata in the original file recovered from repository history identifies Chad Nuttall.";
const CANDICE_EXIF_EVIDENCE =
  "Embedded Artist and Copyright metadata in the original file recovered from repository history identifies Candice Landau.";
const CHRIS_DIRECT_EVIDENCE =
  "Exact filename, pixel dimensions, and visual content match Chris Kurzatkowski's public Saba Tourism Bureau portfolio; original-file metadata is consistent with the April 2026 Saba shoot.";
const CHRIS_RENAMED_EVIDENCE =
  "Pixel dimensions and visual content exactly match a photograph in Chris Kurzatkowski's public Saba Tourism Bureau portfolio; original-file metadata is consistent with the April 2026 Saba shoot.";
const CHAD_OWNER_CONFIRMED_EVIDENCE = "Owner confirmed that Chad Nuttall took this photograph.";

function chadOriginal(input: AttributionInput): ImageAttribution {
  return {
    photographer: "Chad Nuttall",
    attributionStatus: "confirmed",
    rightsStatus: "licensed-original",
    copyrightHolder: "Chad Nuttall",
    copyrightNotice: "Chad Nuttall",
    ...ORIGINAL_LICENSE_METADATA,
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence: input.evidence ?? CHAD_EXIF_EVIDENCE,
  };
}

function candiceCommissioned(input: AttributionInput): ImageAttribution {
  return {
    photographer: "Candice Landau",
    attributionStatus: "confirmed",
    rightsStatus: "tourism-confirmation-pending",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence: input.evidence ?? CANDICE_EXIF_EVIDENCE,
  };
}

function chrisCommissioned(input: AttributionInput): ImageAttribution {
  return {
    photographer: "Chris Kurzatkowski",
    attributionStatus: "confirmed",
    rightsStatus: "tourism-confirmation-pending",
    dateTaken: "2026-04",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence: input.evidence ?? CHRIS_DIRECT_EVIDENCE,
  };
}


function staffSuppliedPortrait({
  staffName,
  ...input
}: AttributionInput & { staffName: string }): ImageAttribution {
  return {
    attributionStatus: "unknown",
    rightsStatus: "unresolved",
    sourceType: "staff-supplied",
    sourceLabel: "Staff-supplied photography",
    creditText: `Courtesy of ${staffName}`,
    rightsNote: "Supplied for use on the Sea Saba website.",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence:
      input.evidence ??
      `Owner confirmed that ${staffName} supplied this portrait for use on the Sea Saba website; the original photographer is unknown.`,
  };
}

function propertySupplied({
  propertyName,
  ...input
}: AttributionInput & { propertyName: string }): ImageAttribution {
  return {
    attributionStatus: "unknown",
    rightsStatus: "unresolved",
    sourceType: "property-supplied",
    sourceLabel: "Property-supplied photography",
    creditText: `Courtesy of ${propertyName}`,
    rightsNote: "Provided by the property for use on the Sea Saba website.",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence:
      input.evidence ??
      `Owner confirmed that ${propertyName} provided this photograph for use on the Sea Saba website; the original photographer is unknown.`,
  };
}

function guestSupplied(input: AttributionInput): ImageAttribution {
  return {
    attributionStatus: "unknown",
    rightsStatus: "unresolved",
    sourceType: "guest-supplied",
    sourceLabel: "Guest-supplied photography",
    creditText: "Courtesy of a Sea Saba guest",
    rightsNote: "Used with the guest's permission.",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence:
      input.evidence ??
      "Owner confirmed that a guest supplied this photograph, granted permission to use it, and preferred not to be named.",
  };
}

function confirmedContributor({
  photographer,
  ...input
}: AttributionInput & { photographer: string }): ImageAttribution {
  return {
    photographer,
    attributionStatus: "confirmed",
    rightsStatus: "unresolved",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence:
      input.evidence ??
      `Owner confirmed that ${photographer} photographed this image; copyright and licensing details remain unconfirmed.`,
  };
}

function chrisOwnerConfirmedCommissioned(input: AttributionInput): ImageAttribution {
  return {
    photographer: "Chris Kurzatkowski",
    attributionStatus: "confirmed",
    rightsStatus: "tourism-confirmation-pending",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence:
      input.evidence ??
      "Owner confirmed that Chris Kurzatkowski photographed this image as part of the Saba Tourism commissioned photography.",
  };
}

function andreTourismCommissioned(input: AttributionInput): ImageAttribution {
  return {
    photographer: "Andre Knol",
    attributionStatus: "confirmed",
    rightsStatus: "tourism-confirmation-pending",
    ...ACQUIRE_LICENSE_METADATA,
    ...input,
    evidence:
      input.evidence ??
      "Owner confirmed that Andre Knol was hired to produce photography for Saba Tourism and that Sea Saba received usage rights through cosponsorship.",
  };
}

const aboutUse = (slug: string, label: string): ImageUsageLink[] => [
  { href: "/about", label: "About Sea Saba" },
  { href: `/about/${slug}`, label: `${label} profile` },
];
const homeAndAreaUse = (anchor: string, label: string): ImageUsageLink[] => [
  { href: "/", label: "Homepage" },
  { href: `/dive-sites#${anchor}`, label: `${label} and individual dive-site pages` },
];

export const IMAGE_ATTRIBUTIONS = {
  "aaron.webp": staffSuppliedPortrait({
    staffName: "Aaron Smith",
    description: "Portrait of Sea Saba instructor and captain Aaron Smith",
    imageUrl: "/images/optimized/aaron.webp",
    evidence: "Owner confirmed that Aaron Smith supplied this portrait for use on the Sea Saba website. It was taken by an unidentified bystander using Aaron's phone.",
    usage: aboutUse("aaron-smith", "Aaron Smith"),
  }),
  "anthony.webp": staffSuppliedPortrait({
    staffName: "Anthony",
    description: "Portrait of Sea Saba transportation team member Anthony",
    imageUrl: "/images/optimized/anthony.webp",
    usage: aboutUse("anthony", "Anthony"),
  }),
  "arawak-hotel.webp": propertySupplied({
    propertyName: "Saba Arawak Hotel",
    description: "Saba Arawak Hotel exterior and pool in Windwardside",
    imageUrl: "/images/optimized/arawak-hotel.webp",
    usage: [{ href: "/plan-your-trip#where-to-stay", label: "Plan Your Trip accommodations" }],
  }),
  "chad-and-katy-nuttall.webp": confirmedContributor({
    photographer: "Melanie Marks",
    description: "Chad and Katy Nuttall with their children Caleb and Skylar",
    imageUrl: "/images/optimized/chad-and-katy-nuttall.webp",
    dateTaken: "2026-04-25",
    rightsNote: "Photographer confirmed by the owner.",
    evidence: "Owner confirmed that Melanie Marks took this photograph using the owner's phone. Original file metadata records the capture date and a OnePlus phone camera.",
    usage: [{ href: "/about", label: "About Sea Saba" }],
  }),
  "chad-nuttall.webp": {
    ...chadOriginal({
      description: "Underwater portrait of Sea Saba owner Chad Nuttall",
      imageUrl: "/images/optimized/chad-nuttall.webp",
      evidence: "Owner confirmed that this is a self-portrait by Chad Nuttall.",
      usage: [{ href: "/about/chad-nuttall", label: "Chad Nuttall profile" }],
    }),
    sourceType: "staff-supplied",
    sourceLabel: "Staff-supplied photography",
    creditText: "Courtesy of Chad Nuttall",
    rightsNote: "Staff-supplied self-portrait. Copyright verified with the owner; the original photography license applies.",
  },
  "colibri-cafe-saba.webp": chrisCommissioned({
    description: "Colibri Cafe entrance and terrace on Saba",
    imageUrl: "/images/optimized/colibri-cafe-saba.webp",
    location: "Windwardside, Saba",
    sourceUrl: chrisPortfolioImage("eenr763t1iea5tfo7z483xqeo8nm4u"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-030.jpg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "cottage-club.webp": propertySupplied({
    propertyName: "Cottage Club",
    description: "Cottage Club cottages and pool in Windwardside",
    imageUrl: "/images/optimized/cottage-club.webp",
    dateTaken: "2008-11-12",
    evidence: "Owner confirmed that Cottage Club provided this photograph for use on the Sea Saba website. Original hotel photograph metadata records a 2008 capture date but no photographer or rights holder.",
    usage: [{ href: "/plan-your-trip#where-to-stay", label: "Plan Your Trip accommodations" }],
  }),
  "cove-bay-saba.webp": chrisCommissioned({
    description: "Cove Bay framed by volcanic hills on Saba",
    imageUrl: "/images/optimized/cove-bay-saba.webp",
    location: "Cove Bay, Saba",
    sourceUrl: chrisPortfolioImage("2jlvvigwjxctyncw67mexm08a5p8l7"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-146 copy.jpeg.`,
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "diver-in-trim.webp": chadOriginal({
    description: "Scuba diver in trim hovering above the reef",
    imageUrl: "/images/optimized/diver-in-trim.webp",
    evidence: CHAD_OWNER_CONFIRMED_EVIDENCE,
    usage: [{ href: "/courses", label: "Dive courses" }],
  }),
  "diver-volcanic-pinnacle-saba.webp": chadOriginal({
    description: "Diver descending toward one of Saba's underwater pinnacles",
    imageUrl: "/images/optimized/diver-volcanic-pinnacle-saba.webp",
    dateTaken: "2021-03-19",
    sourceUrl: "https://chadnuttall.smugmug.com/Saba/i-SqhNwDD",
    evidence: `${CHAD_EXIF_EVIDENCE} The owner also verified the matching SmugMug source photograph.`,
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "divers-above-pinnacle-saba.webp": candiceCommissioned({
    description: "The Needle",
    imageUrl: "/images/optimized/divers-above-pinnacle-saba.webp",
    dateTaken: "2025-03-15",
    location: "The Needle, Saba",
    usage: homeAndAreaUse("pinnacles", "The Pinnacles dive area"),
  }),
  "divers-above-reef-saba.webp": chadOriginal({
    description: "Divers descending along a coral reef edge in the Saba Marine Park",
    imageUrl: "/images/optimized/divers-above-reef-saba.webp",
    location: "Saba Marine Park",
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "diving-hero.webp": chadOriginal({
    description: "Scuba divers and a Sea Saba dive boat at the surface",
    imageUrl: "/images/optimized/diving-hero.webp",
    dateTaken: "2026-03-28",
    evidence: `${CHAD_OWNER_CONFIRMED_EVIDENCE} Original file metadata records capture on a Pixel phone.`,
    usage: [{ href: "/diving", label: "Diving with Sea Saba" }],
  }),
  "el-momo-cottages.webp": propertySupplied({
    propertyName: "El Momo Cottages",
    description: "El Momo Cottages pool and tropical gardens on Booby Hill",
    imageUrl: "/images/optimized/el-momo-cottages.webp",
    dateTaken: "2008-11-20",
    evidence: "Owner confirmed that El Momo Cottages provided this photograph for use on the Sea Saba website. Original hotel photograph metadata records a 2008 capture date but no photographer or rights holder.",
    usage: [{ href: "/plan-your-trip#where-to-stay", label: "Plan Your Trip accommodations" }],
  }),
  "fin-and-tonic-boat-diamond-rock.webp": candiceCommissioned({
    description: "Fin & Tonic at Diamond Rock",
    imageUrl: "/images/optimized/fin-and-tonic-boat-diamond-rock.webp",
    dateTaken: "2025-03-16",
    location: "Diamond Rock, Saba",
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "fort-bay-harbor-office-saba.webp": chrisOwnerConfirmedCommissioned({
    description: "Fort Bay Harbor Office beneath the cliffs of Saba",
    imageUrl: "/images/optimized/fort-bay-harbor-office-saba.webp",
    usage: [{ href: "/visiting-yachts", label: "Visiting yachts" }],
  }),
  "fort-bay-harbor-saba.webp": chrisCommissioned({
    description: "Fort Bay Harbor and the Sea Saba dive operation from the water",
    imageUrl: "/images/optimized/fort-bay-harbor-saba.webp",
    location: "Fort Bay, Saba",
    sourceUrl: chrisPortfolioImage("iu7hrrungqwpwsb3ag4z6zpml81ew2"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-118 copy.jpeg.`,
    usage: [
      { href: "/about", label: "About Sea Saba" },
      { href: "/contact", label: "Contact Sea Saba" },
    ],
  }),
  "fort-bay-two-boats.webp": chadOriginal({
    description: "Two Sea Saba dive boats moored at Fort Bay Harbor",
    imageUrl: "/images/optimized/fort-bay-two-boats.webp",
    evidence: CHAD_OWNER_CONFIRMED_EVIDENCE,
    usage: [
      { href: "/about", label: "About Sea Saba" },
      { href: "/visiting-yachts", label: "Visiting yachts" },
    ],
  }),
  "green-turtle-seagrass-divers.webp": chadOriginal({
    description: "Divers observing a green sea turtle resting in seagrass",
    imageUrl: "/images/optimized/green-turtle-seagrass-divers.webp",
    location: "Saba Marine Park",
    usage: [{ href: "/diving", label: "Diving with Sea Saba" }],
  }),
  "green-turtle-tent-reef.webp": chadOriginal({
    description: "Green turtle gliding over coral reef",
    imageUrl: "/images/optimized/green-turtle-tent-reef.webp",
    dateTaken: "2021-03-16",
    location: "Tent Reef, Saba",
    sourceUrl: "https://chadnuttall.smugmug.com/Saba/i-Dx8MvCP",
    evidence: `${CHAD_EXIF_EVIDENCE} The owner also verified the matching SmugMug source photograph.`,
    usage: homeAndAreaUse("tent-reef", "Tent Reef dive area"),
  }),
  "green-turtle-with-diver-saba.webp": candiceCommissioned({
    description: "Green sea turtle swimming with a diver in the Saba Marine Park",
    imageUrl: "/images/optimized/green-turtle-with-diver-saba.webp",
    dateTaken: "2025-03-17",
    location: "Saba Marine Park",
    usage: [
      { href: "/", label: "Homepage" },
      { href: "/dive-sites", label: "Saba dive sites" },
    ],
  }),
  "guests-on-bow-saba.webp": chadOriginal({
    description: "Guests sitting on the bow of a Sea Saba boat looking toward Saba",
    imageUrl: "/images/optimized/guests-on-bow-saba.webp",
    evidence: CHAD_OWNER_CONFIRMED_EVIDENCE,
    usage: [{ href: "/diving", label: "Diving with Sea Saba" }],
  }),
  "gunner-dive-dog.webp": chadOriginal({
    description: "Gunner the Sea Saba dive dog",
    imageUrl: "/images/optimized/gunner-dive-dog.webp",
    evidence: CHAD_OWNER_CONFIRMED_EVIDENCE,
    usage: [{ href: "/about", label: "About Sea Saba" }],
  }),
  "island-paradise-cafe-saba.webp": chrisCommissioned({
    description: "Island Paradise Cafe interior on Saba",
    imageUrl: "/images/optimized/island-paradise-cafe-saba.webp",
    location: "Windwardside, Saba",
    sourceUrl: chrisPortfolioImage("to8hfmwj77h5ab9h1o0i5e8k04oeaj"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-144.jpg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "jake-mulford.webp": staffSuppliedPortrait({
    staffName: "Jake Mulford",
    description: "Portrait of Sea Saba dive professional Jake Mulford",
    imageUrl: "/images/optimized/jake-mulford.webp",
    evidence: "Owner confirmed that Jake Mulford supplied this portrait for use on the Sea Saba website; the original photographer is unknown.",
    usage: aboutUse("jake-mulford", "Jake Mulford"),
  }),
  "juancho-airport-approach-saba.webp": chrisCommissioned({
    description: "Aerial view of the approach to Juancho Airport on Saba",
    imageUrl: "/images/optimized/juancho-airport-approach-saba.webp",
    location: "Juancho Airport, Saba",
    sourceUrl: chrisPortfolioImage("at4i3db78vxx40tt311d286uww33t3"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-003.jpg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "julianas-hotel.webp": propertySupplied({
    propertyName: "Juliana's Hotel",
    description: "Juliana's Hotel and surrounding village in Windwardside",
    imageUrl: "/images/optimized/julianas-hotel.webp",
    dateTaken: "2019-12-01",
    evidence: "Owner confirmed that Juliana's Hotel provided this photograph for use on the Sea Saba website. Original hotel photograph metadata records a 2019 aerial capture but no photographer or rights holder.",
    usage: [{ href: "/plan-your-trip#where-to-stay", label: "Plan Your Trip accommodations" }],
  }),
  "julijana.webp": staffSuppliedPortrait({
    staffName: "Julijana Masic",
    description: "Portrait of Sea Saba dive professional Julijana Masic",
    imageUrl: "/images/optimized/julijana.webp",
    usage: aboutUse("julijana", "Julijana Masic"),
  }),
  "katy-nuttall.webp": staffSuppliedPortrait({
    staffName: "Katy Nuttall",
    description: "Portrait of Sea Saba co-owner Katy Nuttall on a dive boat",
    imageUrl: "/images/optimized/katy-nuttall.webp",
    evidence: "Owner confirmed that Katy Nuttall supplied this portrait for use on the Sea Saba website; the original photographer is unknown.",
    usage: [{ href: "/about/katy-nuttall", label: "Katy Nuttall profile" }],
  }),
  "ladder-bay-yachts-saba.webp": chadOriginal({
    description: "Yachts at anchor in Ladder Bay with Saba rising behind them",
    imageUrl: "/images/optimized/ladder-bay-yachts-saba.webp",
    evidence: CHAD_OWNER_CONFIRMED_EVIDENCE,
    usage: [{ href: "/visiting-yachts", label: "Visiting yachts" }],
  }),
  "lenny.webp": staffSuppliedPortrait({
    staffName: "Lenroy Sutherland",
    description: "Portrait of Sea Saba divemaster and captain Lenroy Sutherland",
    imageUrl: "/images/optimized/lenny.webp",
    dateTaken: "2023-01-27",
    evidence: "Original staff portrait metadata records capture on a Pixel phone but no photographer. Owner confirmed that Lenroy Sutherland supplied this portrait for use on the Sea Saba website.",
    usage: aboutUse("lenny", "Lenny"),
  }),
  "lilian-caro.webp": staffSuppliedPortrait({
    staffName: "Lilian Caro",
    description: "Portrait of Sea Saba dive professional Lilian Caro",
    imageUrl: "/images/optimized/lilian-caro.webp",
    evidence: "Owner confirmed that Lilian Caro supplied this portrait for use on the Sea Saba website; the original photographer is unknown.",
    usage: aboutUse("lilian-caro", "Lilian Caro"),
  }),
  "lionel.webp": staffSuppliedPortrait({
    staffName: "Lionel",
    description: "Portrait of Sea Saba team member Lionel",
    imageUrl: "/images/optimized/lionel.webp",
    usage: aboutUse("lionel", "Lionel"),
  }),
  "mel.webp": staffSuppliedPortrait({
    staffName: "Melanie Marks",
    description: "Portrait of Sea Saba team member Mel",
    imageUrl: "/images/optimized/mel.webp",
    usage: aboutUse("mel", "Mel"),
  }),
  "nurse-shark-ladder-bay-saba.webp": candiceCommissioned({
    description: "Nurse shark resting beneath a rocky reef ledge",
    imageUrl: "/images/optimized/nurse-shark-ladder-bay-saba.webp",
    dateTaken: "2025-03-17",
    location: "Ladder Bay, Saba",
    usage: homeAndAreaUse("ladder-bay", "Ladder Bay dive area"),
  }),
  "otto.webp": staffSuppliedPortrait({
    staffName: "Otto de Vries",
    description: "Portrait of Sea Saba instructor Otto de Vries",
    imageUrl: "/images/optimized/otto.webp",
    dateTaken: "2022-05-25",
    evidence: "Original staff portrait metadata records a capture date but no photographer. Owner confirmed that Otto de Vries supplied this portrait for use on the Sea Saba website.",
    usage: aboutUse("otto-de-vries", "Otto de Vries"),
  }),
  "rental-bcd-equipment.webp": andreTourismCommissioned({
    description: "Sea Saba rental BCD scuba equipment prepared for divers",
    imageUrl: "/images/optimized/rental-bcd-equipment.webp",
    dateTaken: "2026-04-09",
    evidence: "Owner confirmed that Andre Knol was hired to produce photography for Saba Tourism and that Sea Saba received usage rights through cosponsorship. Original file metadata records a capture date and camera model but no photographer.",
    usage: [{ href: "/courses", label: "Dive courses" }],
  }),
  "robins.webp": staffSuppliedPortrait({
    staffName: "Pierre \"Robins\" Antoine",
    description: "Portrait of Sea Saba divemaster and captain Robins",
    imageUrl: "/images/optimized/robins.webp",
    dateTaken: "2023-01-27",
    evidence: "Original staff portrait metadata records capture on a Pixel phone but no photographer. Owner confirmed that Robins supplied this portrait for use on the Sea Saba website.",
    usage: aboutUse("robins", "Robins"),
  }),
  "saba-024.webp": chrisCommissioned({
    description: "Traditional Saban cottage surrounded by tropical vegetation",
    imageUrl: "/images/optimized/saba-024.webp",
    location: "Saba",
    sourceUrl: chrisPortfolioImage("pw0yabxiz7lid2cylc3tdlo9c7ii8z"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-024 copy.jpeg.`,
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "saba-212.webp": chrisCommissioned({
    description: "Aircraft on the runway at Juancho Airport on Saba",
    imageUrl: "/images/optimized/saba-212.webp",
    location: "Juancho Airport, Saba",
    sourceUrl: chrisPortfolioImage("ccw65u8v8tbiym7ueft82clt36w74q"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-212.jpg.`,
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "saba-beads-jewelry.webp": chrisOwnerConfirmedCommissioned({
    description: "Locally crafted beads and jewelry inspired by Saba",
    imageUrl: "/images/optimized/saba-beads-jewelry.webp",
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-glass-art.webp": chrisCommissioned({
    description: "Glass artist shaping molten glass into handmade art",
    imageUrl: "/images/optimized/saba-glass-art.webp",
    location: "Saba",
    sourceUrl: chrisPortfolioImage("0w1li1r9tkougvmzfo9nohyw8vdoq5"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-063.jpg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-goat-hero.webp": chrisCommissioned({
    description: "Saba goat looking through a vehicle window",
    imageUrl: "/images/optimized/saba-goat-hero.webp",
    location: "Saba",
    sourceUrl: chrisPortfolioImage("udxpa1xv3qhmzzt4z4ygbqy32z7igh"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-062.jpg.`,
    usage: [{ href: "/partners", label: "Partners" }],
  }),
  "saba-hiking-signs.webp": chrisCommissioned({
    description: "Trail signs marking hiking routes across Saba's rainforest",
    imageUrl: "/images/optimized/saba-hiking-signs.webp",
    location: "Saba",
    sourceUrl: chrisPortfolioImage("3sifbbevkikcvm706hpe056oi1ge18"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-166 copy.jpeg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-island-aerial-golden-hour.webp": confirmedContributor({
    photographer: "Kai Wulf",
    description: "Aerial panorama of Saba rising from the Caribbean Sea at golden hour",
    imageUrl: "/images/optimized/saba-island-aerial-golden-hour.webp",
    dateTaken: "2021-10-19",
    location: "Saba",
    rightsNote: "Used with Kai Wulf's personal permission.",
    evidence: "Owner confirmed that Kai Wulf photographed this aerial panorama and personally granted Sea Saba permission to use it. Original metadata records a capture date but no photographer. The Open Graph image is a cropped derivative of this photograph.",
    usage: [{ href: "/", label: "Homepage" }],
  }),
  "saba-lace.webp": chrisOwnerConfirmedCommissioned({
    description: "Traditional handcrafted Saba Lace",
    imageUrl: "/images/optimized/saba-lace.webp",
    evidence: "Owner confirmed that Chris Kurzatkowski photographed the Saba Lace as part of the Saba Tourism commissioned photography. Original photograph metadata records editing history but no photographer or rights holder.",
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-ladder-bay.webp": chrisCommissioned({
    description: "Historic stone ladder carved into the cliffs at Ladder Bay",
    imageUrl: "/images/optimized/saba-ladder-bay.webp",
    location: "Ladder Bay, Saba",
    sourceUrl: chrisPortfolioImage("rltkfjb5wi8fztid3li8vvlgdc22ov"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-102 copy.jpeg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-snorkeling.webp": candiceCommissioned({
    description: "Green sea turtle at the surface while snorkeling on Saba",
    imageUrl: "/images/optimized/saba-snorkeling.webp",
    dateTaken: "2025-03-17",
    location: "Saba",
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-sunset-cruise.webp": guestSupplied({
    description: "Guests watching sunset from the deck of a Sea Saba boat",
    imageUrl: "/images/optimized/saba-sunset-cruise.webp",
    dateTaken: "2025-11-14",
    evidence: "Owner confirmed that a guest supplied this drone photograph, granted permission to use it, and preferred not to be named. Original metadata records a capture date and DJI camera but no photographer.",
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-the-road.webp": chrisCommissioned({
    description: "The winding road through Saba's green hills",
    imageUrl: "/images/optimized/saba-the-road.webp",
    location: "Saba",
    sourceUrl: chrisPortfolioImage("sykut8su4qtseiwpu34rmp2oaz1wjk"),
    evidence: `${CHRIS_RENAMED_EVIDENCE} Matching portfolio file: Saba-048 copy.jpeg.`,
    usage: [{ href: "/plan-your-trip", label: "Plan Your Trip" }],
  }),
  "saba-volcanic-scenery.webp": chrisCommissioned({
    description: "Hiker walking through dense cloud forest on a volcanic trail in Saba",
    imageUrl: "/images/optimized/saba-volcanic-scenery.webp",
    location: "Saba",
    sourceUrl: chrisPortfolioImage("8edt7d9j0x1whe2ovi4r88696xmojg"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-186.jpg.`,
    usage: [{ href: "/about", label: "About Sea Saba" }],
  }),
  "scenery-hotel.webp": propertySupplied({
    propertyName: "Scenery Hotel",
    description: "Scenery Hotel restaurant and terrace with panoramic Caribbean views",
    imageUrl: "/images/optimized/scenery-hotel.webp",
    evidence: "Owner confirmed that Scenery Hotel provided this photograph for use on the Sea Saba website. Original hotel photograph metadata records editing history but no photographer or rights holder.",
    usage: [{ href: "/plan-your-trip#where-to-stay", label: "Plan Your Trip accommodations" }],
  }),
  "students-instruction.webp": chadOriginal({
    description: "Scuba diving students receiving instruction from a Sea Saba instructor",
    imageUrl: "/images/optimized/students-instruction.webp",
    dateTaken: "2026-04-07",
    evidence: `${CHAD_OWNER_CONFIRMED_EVIDENCE} Original file metadata records capture on a Pixel phone.`,
    usage: [{ href: "/courses", label: "Dive courses" }],
  }),
  "two-divers-above-reef-saba.webp": candiceCommissioned({
    description: "Two divers above the reef in the Saba Marine Park",
    imageUrl: "/images/optimized/two-divers-above-reef-saba.webp",
    dateTaken: "2025-03-17",
    location: "Saba Marine Park",
    usage: [{ href: "/dive-log", label: "Sea Saba Dive Log" }],
  }),
  "wells-bay-dive-site-saba.webp": chadOriginal({
    description: "Coral- and sponge-covered reef underwater",
    imageUrl: "/images/optimized/wells-bay-dive-site-saba.webp",
    dateTaken: "2021-03-16",
    location: "Wells Bay, Saba",
    sourceUrl: "https://chadnuttall.smugmug.com/Saba/i-2tcJcmZ",
    evidence: `${CHAD_EXIF_EVIDENCE} The owner also verified the matching SmugMug source photograph.`,
    usage: homeAndAreaUse("wells-bay", "Wells Bay dive area"),
  }),
  "windwardside-dive-site-saba.webp": chadOriginal({
    description: "Elkhorn coral growing on a shallow coral reef",
    imageUrl: "/images/optimized/windwardside-dive-site-saba.webp",
    dateTaken: "2021-11-26",
    location: "Windwardside, Saba",
    sourceUrl: "https://chadnuttall.smugmug.com/Saba/i-JxF9LBC",
    evidence: `${CHAD_EXIF_EVIDENCE} The owner also verified the matching SmugMug source photograph.`,
    usage: homeAndAreaUse("windwardside", "Windwardside dive area"),
  }),
  "windwardside-village-saba.webp": chrisCommissioned({
    description: "Windwardside from the Mas Cahones lookout",
    imageUrl: "/images/optimized/windwardside-village-saba.webp",
    location: "Windwardside, Saba",
    sourceUrl: chrisPortfolioImage("bryyjb6uuzr7039wcc3pt5ynxlkpyh"),
    evidence: `${CHRIS_DIRECT_EVIDENCE} Matching portfolio file: Saba-200 copy.jpeg; owner previously confirmed this photographer assignment.`,
    usage: [
      { href: "/", label: "Homepage" },
      { href: "/plan-your-trip", label: "Plan Your Trip" },
      { href: "/donate", label: "Support Saba" },
    ],
  }),
} as const satisfies Record<string, ImageAttribution>;

export type ImageAssetKey = keyof typeof IMAGE_ATTRIBUTIONS;


export const HOMEPAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["cove-bay-saba.webp"],
  IMAGE_ATTRIBUTIONS["diver-volcanic-pinnacle-saba.webp"],
  IMAGE_ATTRIBUTIONS["divers-above-pinnacle-saba.webp"],
  IMAGE_ATTRIBUTIONS["divers-above-reef-saba.webp"],
  IMAGE_ATTRIBUTIONS["fin-and-tonic-boat-diamond-rock.webp"],
  IMAGE_ATTRIBUTIONS["green-turtle-tent-reef.webp"],
  IMAGE_ATTRIBUTIONS["green-turtle-with-diver-saba.webp"],
  IMAGE_ATTRIBUTIONS["nurse-shark-ladder-bay-saba.webp"],
  IMAGE_ATTRIBUTIONS["saba-024.webp"],
  IMAGE_ATTRIBUTIONS["saba-212.webp"],
  IMAGE_ATTRIBUTIONS["saba-island-aerial-golden-hour.webp"],
  IMAGE_ATTRIBUTIONS["wells-bay-dive-site-saba.webp"],
  IMAGE_ATTRIBUTIONS["windwardside-dive-site-saba.webp"],
  IMAGE_ATTRIBUTIONS["windwardside-village-saba.webp"],
] as const;

export const DIVING_PAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["diving-hero.webp"],
  IMAGE_ATTRIBUTIONS["green-turtle-seagrass-divers.webp"],
  IMAGE_ATTRIBUTIONS["guests-on-bow-saba.webp"],
] as const;

export const DIVE_SITES_PAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["green-turtle-with-diver-saba.webp"],
  IMAGE_ATTRIBUTIONS["divers-above-pinnacle-saba.webp"],
  IMAGE_ATTRIBUTIONS["green-turtle-tent-reef.webp"],
  IMAGE_ATTRIBUTIONS["nurse-shark-ladder-bay-saba.webp"],
  IMAGE_ATTRIBUTIONS["wells-bay-dive-site-saba.webp"],
  IMAGE_ATTRIBUTIONS["windwardside-dive-site-saba.webp"],
] as const;

export const COURSES_PAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["diver-in-trim.webp"],
  IMAGE_ATTRIBUTIONS["rental-bcd-equipment.webp"],
  IMAGE_ATTRIBUTIONS["students-instruction.webp"],
] as const;

export const PLAN_YOUR_TRIP_PAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["arawak-hotel.webp"],
  IMAGE_ATTRIBUTIONS["colibri-cafe-saba.webp"],
  IMAGE_ATTRIBUTIONS["cottage-club.webp"],
  IMAGE_ATTRIBUTIONS["el-momo-cottages.webp"],
  IMAGE_ATTRIBUTIONS["island-paradise-cafe-saba.webp"],
  IMAGE_ATTRIBUTIONS["juancho-airport-approach-saba.webp"],
  IMAGE_ATTRIBUTIONS["julianas-hotel.webp"],
  IMAGE_ATTRIBUTIONS["saba-beads-jewelry.webp"],
  IMAGE_ATTRIBUTIONS["saba-glass-art.webp"],
  IMAGE_ATTRIBUTIONS["saba-hiking-signs.webp"],
  IMAGE_ATTRIBUTIONS["saba-lace.webp"],
  IMAGE_ATTRIBUTIONS["saba-ladder-bay.webp"],
  IMAGE_ATTRIBUTIONS["saba-snorkeling.webp"],
  IMAGE_ATTRIBUTIONS["saba-sunset-cruise.webp"],
  IMAGE_ATTRIBUTIONS["saba-the-road.webp"],
  IMAGE_ATTRIBUTIONS["scenery-hotel.webp"],
  IMAGE_ATTRIBUTIONS["windwardside-village-saba.webp"],
] as const;

export const PARTNERS_PAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["saba-goat-hero.webp"],
] as const;

export const VISITING_YACHTS_PAGE_IMAGES = [
  IMAGE_ATTRIBUTIONS["fort-bay-harbor-office-saba.webp"],
  IMAGE_ATTRIBUTIONS["fort-bay-two-boats.webp"],
  IMAGE_ATTRIBUTIONS["ladder-bay-yachts-saba.webp"],
] as const;

export const ABOUT_PAGE_OPERATION_IMAGES = [
  IMAGE_ATTRIBUTIONS["fort-bay-harbor-saba.webp"],
  IMAGE_ATTRIBUTIONS["fort-bay-two-boats.webp"],
  IMAGE_ATTRIBUTIONS["saba-volcanic-scenery.webp"],
  IMAGE_ATTRIBUTIONS["chad-and-katy-nuttall.webp"],
] as const;

export const HOME_DIVE_AREA_IMAGES = {
  pinnacles: IMAGE_ATTRIBUTIONS["diver-volcanic-pinnacle-saba.webp"],
  tentReef: IMAGE_ATTRIBUTIONS["green-turtle-tent-reef.webp"],
  ladderBay: IMAGE_ATTRIBUTIONS["nurse-shark-ladder-bay-saba.webp"],
  wellsBay: IMAGE_ATTRIBUTIONS["wells-bay-dive-site-saba.webp"],
  windwardside: IMAGE_ATTRIBUTIONS["windwardside-dive-site-saba.webp"],
} as const;

export function imageCreditText(image: ImageAttribution): string | undefined {
  return image.creditText ?? image.photographer;
}

export function formatImageCaption(image: ImageAttribution): string {
  const credit = imageCreditText(image);
  return credit ? `${image.description} - ${credit}` : image.description;
}

/** Short visible credit for high-impact hero images where the alt text and
 * adjacent copy already describe the photograph. */
export function compactImageCredit(image: ImageAttribution): string | undefined {
  const credit = imageCreditText(image);
  return credit ? `Photo: ${credit}` : undefined;
}

export function imageAttributionByUrl(imageUrl: string): ImageAttribution | undefined {
  return (Object.values(IMAGE_ATTRIBUTIONS) as ImageAttribution[]).find(
    (image) => image.imageUrl === imageUrl
  );
}

export function imageCaptionByUrl(imageUrl: string): string | undefined {
  const image = imageAttributionByUrl(imageUrl);
  return image ? formatImageCaption(image) : undefined;
}
