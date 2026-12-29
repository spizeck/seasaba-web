/**
 * Centralized section-anchor IDs.
 *
 * These constants are the single source of truth for on-page section `id`s that
 * are also used as redirect targets (see `data/redirects.ts`). Import them in
 * page markup and in the redirect map so that changing an anchor in one place
 * updates both, and a rename can never silently break a legacy redirect.
 */

export const diveSiteAnchors = {
  pinnacles: "pinnacles",
  tentReef: "tent-reef",
  ladderBay: "ladder-bay",
  wellsBay: "wells-bay",
  windwardside: "windwardside",
} as const;

export const divingAnchors = {
  options: "dive-options",
  sabaDiving: "saba-diving",
  diveDay: "dive-day",
  certification: "certification",
  mixedExperience: "mixed-experience",
  juniorDivers: "junior-divers",
  equipment: "equipment",
  nitrox: "nitrox",
  marinePark: "marine-park",
  faq: "faq",
  altitudeFlying: "altitude-flying",
  technicalDiving: "technical-diving",
} as const;

export const planYourTripAnchors = {
  gettingHere: "getting-here",
  whereToStay: "where-to-stay",
  whenToVisit: "when-to-visit",
  whatToBring: "what-to-bring",
  goodToKnow: "good-to-know",
  recommendedPartners: "recommended-partners",
  restaurants: "restaurants",
  history: "history",
  hiking: "hiking",
  snorkeling: "snorkeling",
  experiences: "experiences",
  faq: "faq",
} as const;

export const coursesAnchors = {
  nitrox: "nitrox",
  technical: "technical",
} as const;

export const visitingYachtsAnchors = {
  arriving: "arriving",
  mooring: "mooring",
  comingAshore: "coming-ashore",
  diving: "diving",
  charter: "charter",
  equipment: "equipment",
  conditions: "conditions",
  contact: "contact",
} as const;

export const partnersAnchors = {
  whereToStay: "where-to-stay",
  restaurants: "restaurants",
  transportation: "transportation",
  localPartners: "local-partners",
  divePartners: "dive-partners",
  trainingAgencies: "training-agencies",
  equipmentPartners: "equipment-partners",
  travelPartners: "travel-partners",
  conservationPartners: "conservation-partners",
} as const;

export const termsAnchors = {
  privateCharters: "private-charters",
  diveCourses: "dive-courses",
  multiDayPackages: "multi-day-packages",
  safetyCancellations: "safety-cancellations",
  scheduleChanges: "schedule-changes",
} as const;
