import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import BookPage from "@/app/(en)/book/page";
import CoursesPage from "@/app/(en)/(content)/courses/page";
import DivingPage from "@/app/(en)/(content)/diving/page";
import PlanYourTripPage from "@/app/(en)/(content)/plan-your-trip/page";
import TermsPage from "@/app/(en)/(content)/terms/page";
import VisitingYachtsPage from "@/app/(en)/(content)/visiting-yachts/page";
import { DIVE_PRODUCTS } from "@/data/operations";
import { coursesAnchors, planYourTripAnchors, termsAnchors } from "@/lib/anchors";

// Guards the owner-approved policies against contradictions returning on any
// page. /terms is the canonical source; other pages link to its sections.

const textOf = (element: React.ReactElement) =>
  (render(element).container.textContent ?? "").replace(/\s+/g, " ");

function sectionText(element: React.ReactElement, id: string) {
  const section = render(element).container.querySelector(`#${id}`);
  expect(section, `missing #${id}`).not.toBeNull();
  return (section?.textContent ?? "").replace(/\s+/g, " ");
}

const bookPage = () => BookPage({ searchParams: Promise.resolve({}) });

describe("canonical terms", () => {
  it("states one private charter policy with a 50% non-refundable deposit", () => {
    const text = sectionText(<TermsPage />, termsAnchors.privateCharters);
    expect(text).toMatch(/private diving charters, private sunset cruises, Sea Saba vessel charters for visiting yachts, and yacht tender charters/);
    expect(text).toMatch(/50% non-refundable deposit/);
    expect(text).toMatch(/balance is due 14 days before/);
    expect(text).toMatch(/more than 14 days before departure, the 50% deposit is forfeited/);
    expect(text).toMatch(/14 days or less before departure.*non-refundable/);
    expect(text).toMatch(/Charters already confirmed keep the terms agreed at booking/);
    expect(text).not.toMatch(/25%|30 days/);
  });

  it("bases course deposits on eLearning, capped at the course price", () => {
    const text = sectionText(<TermsPage />, termsAnchors.diveCourses);
    expect(text).toMatch(/deposit equals the retail cost of the required eLearning and never exceeds the total course price/);
    expect(text).toMatch(/courses without eLearning, the deposit is 25%/);
    expect(text).toMatch(/considered delivered and the corresponding deposit is non-refundable/);
  });

  it("allows one non-diving day in total per multi-day package", () => {
    const text = sectionText(<TermsPage />, termsAnchors.multiDayPackages);
    expect(text).toMatch(/one non-diving day in total/);
    expect(text).toMatch(/new reservations made from January 1, 2027/);
    expect(text).not.toMatch(/two or more non-diving days/);
  });

  it("separates safety cancellations from guest denial and guest itinerary changes", () => {
    const text = sectionText(<TermsPage />, termsAnchors.safetyCancellations);
    expect(text).toMatch(/reschedule or receive a refund/);
    expect(text).toMatch(/No administrative fee is deducted/);
    expect(text).toMatch(/does not apply when an individual guest is denied participation/);
    expect(text).toMatch(/own travel plans change/);
  });

  it("keeps force majeure from overriding safety-cancellation refunds", () => {
    expect(textOf(<TermsPage />)).toMatch(/Nothing in this section overrides a guest's right to reschedule or receive a refund when Sea Saba cancels for safety/);
  });
});

describe("other pages agree with the terms", () => {
  it("describes the package rest day as a total on the booking page", async () => {
    const text = textOf(await bookPage());
    expect(text).toMatch(/reservations made from January 1, 2027, each package can include one non-diving day in total/);
    expect(text).toMatch(/\$10 fuel surcharge currently applies once per recreational diver, per reservation/);
    expect(text).toMatch(/does not apply to courses/);
  });

  it("links to the canonical policy sections instead of restating them", async () => {
    const hrefs = (element: React.ReactElement) =>
      [...render(element).container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs(await bookPage())).toEqual(
      expect.arrayContaining([
        `/terms#${termsAnchors.multiDayPackages}`,
        `/terms#${termsAnchors.privateCharters}`,
        `/plan-your-trip#${planYourTripAnchors.snorkeling}`,
      ])
    );
    expect(hrefs(<CoursesPage />)).toContain(`/terms#${termsAnchors.diveCourses}`);
    expect(hrefs(<VisitingYachtsPage />)).toContain(`/terms#${termsAnchors.privateCharters}`);
    expect(hrefs(<PlanYourTripPage />)).toContain(`/terms#${termsAnchors.privateCharters}`);
    expect(hrefs(<DivingPage />)).toEqual(
      expect.arrayContaining([
        `/terms#${termsAnchors.safetyCancellations}`,
        `/terms#${termsAnchors.multiDayPackages}`,
      ])
    );
  });

  it("presents eight charter guests as a recommendation", () => {
    expect(DIVE_PRODUCTS.private.capacity).toMatch(/recommended/i);
  });
});

describe("training facts", () => {
  it("lists age-specific ratios as Sea Saba limits, not agency rules", () => {
    const text = textOf(<CoursesPage />);
    expect(text).toMatch(/Sea Saba's own limits for open-water training, not SDI or TDI rules/);
    expect(text).toMatch(/Confined-water sessions follow SDI\/TDI standards/);
    expect(sectionText(<CoursesPage />, "open-water")).toMatch(/Ages 10–11, one student per instructor\. Ages 12–14, two\. Ages 15 and older, three/);
    expect(sectionText(<CoursesPage />, "advanced-adventure")).toMatch(/Minimum age 12/);
    expect(sectionText(<CoursesPage />, "rescue")).toMatch(/Minimum age 15/);
    expect(text).not.toMatch(/ratio max/);
  });

  it("offers only the three TDI courses available by arrangement", () => {
    const text = sectionText(<CoursesPage />, coursesAnchors.technical);
    for (const name of ["Intro to Tech", "Advanced Nitrox", "Decompression Procedures"]) {
      expect(text).toContain(name);
    }
    expect(text).toMatch(/freelance TDI instructor/);
    expect(text).not.toMatch(/combo/i);
    expect(textOf(<DivingPage />)).not.toMatch(/does not provide technical training/i);
  });

  it("does not advertise self-purchased eLearning or free Nitrox certification", async () => {
    for (const text of [textOf(<CoursesPage />), textOf(<TermsPage />), textOf(<DivingPage />), textOf(await bookPage())]) {
      expect(text).not.toMatch(/free nitrox (certification|course)|purchase (your|my) own elearning|already have (your|my) elearning/i);
    }
  });
});

it("llms.txt does not claim courses are booked online", () => {
  const text = readFileSync("public/llms.txt", "utf8");
  expect(text).not.toMatch(/reservation for dives, courses/i);
  expect(text).toMatch(/courses are arranged by contacting Sea Saba/i);
});
