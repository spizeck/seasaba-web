import { createMetadata } from "@/lib/metadata";
import { COURSES_PAGE_IMAGES } from "@/data/image-attribution";
import { PageHero } from "@/components/page-hero";
import { FeatureImage } from "@/components/feature-image";
import { BookingCTA } from "@/components/booking-cta";
import { TrackedInternalButton } from "@/components/tracked-internal-button";
import Link from "next/link";
import { Award, Users, CheckCircle, Ship, MapPin, Wrench, Car, ShieldCheck, Compass } from "lucide-react";
import { coursesAnchors, termsAnchors } from "@/lib/anchors";
import { FACILITY_DIRECTORY_URL, OPERATIONS } from "@/data/operations";
import { BUSINESS_ID, ImageObjectsJsonLd, JsonLd } from "@/components/structured-data";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

export const metadata = createMetadata({
  title: "Scuba Courses & Certifications",
  description:
    "SDI and TDI scuba diving courses in Saba. From Try Scuba to Divemaster, learn with experienced instructors in the Caribbean's most unique marine park.",
  path: "/courses",
});
const WHY_TRAIN_SABA = [
  {
    icon: Award,
    title: "Professional SDI & TDI Training",
    description:
      "Sea Saba is an SDI 5 Star Dive Center, TDI 5 Star Dive Center, and First Response Provider Training Center.",
  },
  {
    icon: Users,
    title: "Small Class Sizes",
    description:
      "Personal attention and flexible pacing to help you learn with confidence.",
  },
  {
    icon: Compass, // or Anchor
    title: "40+ Years of Experience",
    description:
      `Since ${OPERATIONS.establishedYear}, Sea Saba has introduced thousands of divers to the underwater world and the reefs of Saba.`,
  },

  {
    icon: MapPin,
    title: "Protected Marine Park",
    description:
      "Train in one of the Caribbean's most pristine and well-managed marine environments.",
  },
  {
    icon: Ship,
    title: "From Harbor to Reef",
    description:
      `Start in the calm waters of ${OPERATIONS.harbor} to perfect buoyancy and weighting before completing open water dives on Saba's spectacular reef sites.`,
  },
  {
    icon: Wrench,
    title: "Premium Equipment Included",
    description:
      "Train with modern Scubapro equipment and wrist-mounted dive computers. XDeep backplate and wing systems are also available for divers who prefer a streamlined setup.",
  },

  {
    icon: CheckCircle,
    title: `Free ${OPERATIONS.nitroxBlend} Nitrox`,
    description:
      `Complimentary ${OPERATIONS.nitroxBlend} Nitrox for certified nitrox divers when appropriate.`,
  },
  {
    icon: Car,
    title: "Complimentary Taxi Transport",
    description:
      "Free transportation for scheduled training dives so you can focus on learning.",
  },
  {
    icon: ShieldCheck,
    title: "Safety First",
    description:
      "Small groups, experienced instructors and well-maintained equipment help ensure a safe and enjoyable learning experience.",
  },
];

interface Course {
  id: string;
  name: string;
  level: string;
  duration: string;
  description: string;
  includes: string[];
  /** Sea Saba age limits and open-water ratios (not agency standards). */
  ageLimits?: string;
  cta: string;
  path: string;
  options?: string[];
  note?: string;
  subcourses?: { name: string; level: string; duration: string }[];
}

const COURSES: Course[] = [
  {
    id: "try-scuba",
    name: "Try Scuba",
    level: "Beginner",
    duration: "Full day",
    description:
      "Your first breath underwater, taken on a real dive site. No certification required, just curiosity. A Sea Saba instructor guides you every step of the way, from a quick skills introduction in Fort Bay Harbor to a supervised boat dive on the reef.",
    includes: ["All equipment provided", "Supervised boat dive", "Small instructor-led groups", "No experience needed"],
    ageLimits: "Ages 10–11, one student per instructor. Ages 12 and older, two.",
    cta: "Request Try Scuba Info",
    path: "/contact?interest=try-scuba",
  },
  {
    id: "open-water",
    name: "SDI Open Water Diver",
    level: "Beginner",
    duration: "3 days",
    description:
      "Required SDI eLearning is included in your course price. Sea Saba arranges access after booking, so you can complete your academics before arrival and spend your vacation diving rather than sitting in a classroom. Confined water sessions take place in the calm waters of Fort Bay Harbor, and your four certification dives are completed from Sea Saba's boats on actual sites within the Saba Marine Park.",
    includes: ["Required eLearning included", "Confined water sessions in Fort Bay Harbor", "Four boat dives in the Saba Marine Park", "All equipment included"],
    ageLimits: "Ages 10–11, one student per instructor. Ages 12–14, two. Ages 15 and older, three.",
    cta: "Request Open Water Info",
    path: "/contact?interest=sdi-open-water",
  },
  {
    id: "advanced-adventure",
    name: "SDI Advanced Adventure Diver",
    level: "Intermediate",
    duration: "2 days",
    description:
      "Build confidence, sharpen your skills, and explore new areas of diving through adventure and specialty training conducted on Saba's diverse reef systems. Required eLearning is included, so you can complete the academics in advance and spend your time in the water.",
    includes: ["Five boat dives", "Required eLearning included", "Deep Diver and Navigation mandatory", "Flexible course options", "Equipment included"],
    ageLimits: "Minimum age 12. Ages 12–14, two students per instructor. Ages 15 and older, three.",
    cta: "Request Advanced Training Info",
    path: "/contact?interest=sdi-advanced-specialty",
    options: ["Navigation*", "Deep Diver*", "Drift Diving", "Boat Diving", "Computer Diving", "Marine Ecosystems Awareness", "Underwater Photography", "Advanced Buoyancy"],
  },
  {
    id: coursesAnchors.nitrox,
    name: "SDI Computer Nitrox Diver",
    level: "Specialty",
    duration: "1 day",
    description:
      `Enriched air (Nitrox) is the most popular scuba specialty, and it fits Saba perfectly. Because Sea Saba includes complimentary ${OPERATIONS.nitroxBlend} Nitrox for certified divers, getting Nitrox certified is an easy way to get more from Saba's deeper pinnacles and multi-day dive schedules. Sea Saba arranges the required eLearning after booking, so you can complete the academics before you arrive and finish the certification during your trip. The course itself does not include any dives.`,
    includes: ["Required eLearning included", "Non-diving course", "Enriched air planning and analysis", "Can be combined with your dive days", `Free ${OPERATIONS.nitroxBlend} Nitrox afterward for certified divers`],
    cta: "Request Nitrox Course Info",
    path: "/contact?interest=sdi-nitrox",
  },
  {
    id: "rescue",
    name: "SDI Rescue Diver",
    level: "Advanced",
    duration: "2-3 days",
    description:
      "Become a more capable and confident diver by learning to recognize, prevent, and manage problems underwater. Rescue training makes you a stronger dive buddy and a more situationally aware diver in any environment. Sea Saba arranges the required eLearning after booking. Current First Aid/CPR certification is required.",
    includes: ["Required eLearning included", "Rescue scenarios and practical exercises", "Emergency management skills", "Current First Aid/CPR certification required"],
    ageLimits: "Minimum age 15. Up to three students per instructor.",
    cta: "Request Rescue Diver Info",
    path: "/contact?interest=sdi-rescue",
  },
  {
    id: "divemaster",
    name: "SDI Divemaster",
    level: "Professional",
    duration: "4-8 weeks",
    description:
      "Gain real-world experience assisting instructors, supporting students, and participating in daily operations aboard Sea Saba's dive boats. Divemaster training at Sea Saba is hands-on from day one, set against some of the Caribbean's most dramatic underwater terrain. Sea Saba arranges the required eLearning after booking.",
    includes: ["Required eLearning included", "Leadership development", "Practical experience with daily operations", "Theory and watermanship evaluations", "Guided dive experience"],
    cta: "Request Divemaster Info",
    path: "/contact?interest=sdi-divemaster",
    note: "Internship opportunities may be available for candidates who can spend an extended period on Saba. Contact us to discuss a custom internship plan.",
  },
  {
    id: coursesAnchors.technical,
    name: "TDI Technical Courses",
    level: "Technical",
    duration: "Varies",
    description:
      "For experienced divers ready to push beyond recreational limits, TDI training at Sea Saba focuses on proper procedures, gas management, and equipment configurations suited to Saba's deeper pinnacles and walls. Courses are arranged in advance with a qualified freelance TDI instructor and are not routinely scheduled. Availability depends on the instructor, the course, your prerequisites, and TDI standards. Sea Saba arranges the required technical eLearning after booking.",
    includes: ["Required eLearning included", "Advanced dive planning", "Technical procedures and gas management", "Equipment configuration and streamlining"],
    cta: "Request Technical Diving Info",
    path: "/contact?interest=tdi-technical",
    note: "Contact us before planning your trip to confirm availability and get a current quote. Technical BCDs and regulators are not available for rental.",
    subcourses: [
      { name: "Intro to Tech", level: "Introductory", duration: "2-3 days" },
      { name: "Advanced Nitrox", level: "Technical", duration: "2-3 days" },
      { name: "Decompression Procedures", level: "Technical", duration: "3 days" },
    ],
  },
];

export default function CoursesPage() {
  return (
    <>
      <ImageObjectsJsonLd images={[...COURSES_PAGE_IMAGES]} />

      <PageHero
        src="/images/optimized/diver-in-trim.webp"
        alt="Scuba diver in perfect trim hovering over the reef in the Saba Marine Park"
        title="Learn to Dive with Sea Saba"
        subtitle="SDI and TDI training in one of the Caribbean's most unique marine parks"
        imageClassName="object-[80%_center] md:object-[75%_center] lg:object-center"
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: COURSES.map((course, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Course",
              name: course.name,
              description: course.description,
              provider: { "@id": BUSINESS_ID, "@type": "Organization", name: SITE_NAME, sameAs: SITE_URL },
            },
          })),
        }}
      />

      <p className="text-base leading-relaxed text-muted-foreground">
        Whether you are taking your first breath underwater, continuing your education,
        or building technical diving skills, Sea Saba offers professional SDI and TDI
        instruction in the protected waters of the Saba Marine Park.
      </p>

      {/* Why Train with Sea Saba */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-foreground">Why Train with Sea Saba</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_TRAIN_SABA.map((item) => (
            <div key={item.title} className="rounded-lg border border-border/40 bg-muted/20 p-4">
              <item.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Sea Saba is listed in the{" "}
          <a
            href={FACILITY_DIRECTORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md font-medium text-primary underline-offset-4 hover:underline focus-ring"
          >
            official SDI/TDI dive center directory
          </a>.
        </p>
      </section>

      {/* Personalized Instruction */}
      <section className="mt-12">
        <FeatureImage
          src="/images/optimized/students-instruction.webp"
          alt="Scuba diving students receiving instruction from a Sea Saba instructor"
          objectPosition="left"
          imageRight
          centerText
        >
          <div>
            <h2 className="text-xl font-semibold text-foreground">Personalized Instruction</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              At Sea Saba, we&apos;ve always believed learning is better in small groups. Most courses are
              taught 1:1 or 2:1, giving students the attention and flexibility they deserve. For larger
              groups, additional instructors and assistants are added to maintain the same personal
              experience.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Small groups aren&apos;t a new trend for us. They&apos;ve been our philosophy since {OPERATIONS.establishedYear}.
            </p>
          </div>
        </FeatureImage>
      </section>

      {/* Modern Rental Equipment */}
      <section className="mt-12">
        <FeatureImage
          src="/images/optimized/rental-bcd-equipment.webp"
          alt="Sea Saba rental BCD scuba equipment available for student divers"
          centerText
        >
          <div>
            <h2 className="text-xl font-semibold text-foreground">Modern Rental Equipment</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Recreational in-water courses include full use of our modern Scubapro equipment: BCDs,
              regulators, wetsuits, masks, fins, and wrist-mounted dive computers. XDeep backplate and
              wing systems are also available for recreational divers who prefer a streamlined setup.
              Nitrox is complimentary for certified divers when appropriate.
            </p>
          </div>
        </FeatureImage>
      </section>

      {/* Courses */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold text-foreground">Course Offerings</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose your path from beginner experiences through professional and technical certification.
        </p>
        <p className="mt-3 rounded-lg border border-primary/15 bg-primary/5 p-3 text-sm leading-relaxed text-muted-foreground">
          Required eLearning materials are included in your course price. Sea Saba will arrange
          access to your online training after booking. There is no need to purchase eLearning separately.
          Deposits and cancellations are covered in our{" "}
          <Link href={`/terms#${termsAnchors.diveCourses}`} className="font-medium text-primary hover:underline underline-offset-4">
            course terms
          </Link>
          .
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The ages and instructor ratios below are Sea Saba&apos;s own limits for open-water training,
          not SDI or TDI rules. Where an agency limit is stricter, it applies instead. Confined-water
          sessions follow SDI/TDI standards for each course. Instructors reduce ratios further when
          conditions or student needs call for it.
        </p>

        <div className="mt-6 space-y-6">
          {COURSES.map((course) => (
            <div
              key={course.name}
              id={course.id}
              className="scroll-mt-24 rounded-lg border border-border/60 bg-card p-6 transition-colors hover:border-primary/20"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{course.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {course.level} • {course.duration}
                  </p>
                </div>
                <TrackedInternalButton
                  variant="outline"
                  size="sm"
                  href={course.path}
                  eventName="contact_click"
                  buttonText={course.cta}
                  buttonLocation="course_card"
                >
                  {course.cta}
                </TrackedInternalButton>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {course.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {course.includes.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground"
                  >
                    <CheckCircle className="h-3 w-3" />
                    {item}
                  </span>
                ))}
              </div>

              {course.ageLimits && (
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">Ages and open-water ratios:</span>{" "}
                  {course.ageLimits}
                </p>
              )}

              {course.options && course.options.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Optional Adventure Dives</h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {course.options.map((option) => (
                      <span
                        key={option}
                        className="rounded-full border border-border/50 bg-background px-2.5 py-1 text-xs font-medium text-foreground/80"
                      >
                        {option}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {course.note && (
                <p className="mt-4 text-xs italic leading-relaxed text-muted-foreground">{course.note}</p>
              )}

              {course.subcourses && course.subcourses.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Available Technical Courses</h4>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {course.subcourses.map((sub) => (
                      <div
                        key={sub.name}
                        className="rounded-md border border-border/50 bg-muted/30 px-3 py-2 text-sm"
                      >
                        <span className="font-medium text-foreground">{sub.name}</span>
                        <span className="block text-xs text-muted-foreground">{sub.level} • {sub.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Course Availability Note */}
      <section className="mt-12 rounded-lg border border-border/40 bg-muted/20 p-6">
        <h2 className="text-lg font-semibold text-foreground">Course Availability</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Course availability depends on instructor scheduling, student experience, weather,
          and course requirements. Contact Sea Saba if you are planning training during your visit.
        </p>
        <div className="mt-4">
          <TrackedInternalButton
            variant="outline"
            href="/contact"
            eventName="contact_click"
            buttonText="Contact Sea Saba"
            buttonLocation="course_availability"
          >
            Contact Sea Saba
          </TrackedInternalButton>
        </div>
      </section>

      {/* Courses are inquiry-based, not bookable in Checkfront — send course
          seekers to the contact form rather than a booking page without them. */}
      <BookingCTA
        heading="Start your training"
        description="Reserve your course or request more information about SDI and TDI training in Saba."
        buttonText="Contact Us About Courses"
        href="/contact?interest=course-inquiry"
        className="mt-12"
        buttonLocation="courses_footer_cta"
      />
    </>
  );
}

