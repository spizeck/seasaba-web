import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import TeamMemberPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/(en)/(content)/about/[slug]/page";
import { PROFILE_MEMBERS } from "@/data/team";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

function jsonLdBlocks(container: HTMLElement): Record<string, unknown>[] {
  return Array.from(
    container.querySelectorAll('script[type="application/ld+json"]')
  ).map((script) => JSON.parse(script.textContent ?? "null"));
}

describe("team profile static generation", () => {
  it("generates exactly the canonical staff profile routes", () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(PROFILE_MEMBERS.length);
    expect(params.map((entry) => entry.slug)).toEqual(
      PROFILE_MEMBERS.map((member) => member.slug)
    );
    expect(params.map((entry) => entry.slug)).toContain("jake-mulford");
    expect(params.map((entry) => entry.slug)).toContain("lilian-caro");
    expect(params.map((entry) => entry.slug)).not.toContain("gunner");
    expect(params.map((entry) => entry.slug)).not.toContain("jeanine-marc");
  });

  it("creates unique canonical metadata for Jake", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "jake-mulford" }),
    });
    expect(metadata.title).toBe("Jake Mulford, Scuba Instructor");
    expect(metadata.description).toContain("Born in South Florida");
    expect(metadata.alternates?.canonical).toBe(
      "https://www.seasaba.com/about/jake-mulford"
    );
    expect(metadata.openGraph).toMatchObject({
      title: "Jake Mulford, Scuba Instructor",
      url: "https://www.seasaba.com/about/jake-mulford",
    });
  });

  it("unknown profile slugs use notFound", async () => {
    await expect(
      TeamMemberPage({ params: Promise.resolve({ slug: "not-a-team-member" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("team profile pages", () => {
  it("renders Jake's approved biography, qualifications, and accurate Person schema", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "jake-mulford" }),
    });
    const { container } = render(ui);

    expect(screen.getByRole("heading", { level: 1, name: "Jake Mulford" })).toBeInTheDocument();
    expect(screen.getByText("Scuba Instructor")).toBeInTheDocument();
    expect(screen.getByText(/cool mountain rivers of North Carolina/)).toBeInTheDocument();
    expect(screen.getByText(/Python script to organize and edit/)).toBeInTheDocument();
    expect(screen.getByText("Open Water Scuba Instructor")).toBeInTheDocument();
    expect(screen.queryByText("Favorite Saba dive sites")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Meet the Crew/ })).toHaveAttribute(
      "href",
      "/about#meet-the-crew"
    );

    const person = jsonLdBlocks(container).find((block) => block["@type"] === "Person")!;
    expect(person).toMatchObject({
      "@type": "Person",
      "@id": "https://www.seasaba.com/about/jake-mulford#person",
      name: "Jake Mulford",
      jobTitle: "Scuba Instructor",
      url: "https://www.seasaba.com/about/jake-mulford",
      mainEntityOfPage: "https://www.seasaba.com/about/jake-mulford",
    });
    expect(person.worksFor).toEqual({
      "@id": "https://www.seasaba.com/#business",
    });
  });

  it("renders Lilian's approved biography and languages", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "lilian-caro" }),
    });
    render(ui);

    expect(screen.getByRole("heading", { level: 1, name: "Lilian Caro" })).toBeInTheDocument();
    expect(screen.getByText(/teaching law and sharing her passion/)).toBeInTheDocument();
    expect(screen.getByText(/tears of pure happiness/)).toBeInTheDocument();
    expect(screen.getByText("Spanish")).toBeInTheDocument();
    expect(screen.getByText("English")).toBeInTheDocument();
    expect(screen.getByText("A little Portuñol")).toBeInTheDocument();
  });

  it("does not repeat the short biography when no extended biography exists", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "lionel" }),
    });
    render(ui);

    expect(screen.getAllByText(/A Saban native, freelance instructor/)).toHaveLength(1);
    expect(screen.queryByRole("heading", { name: "About Lionel" })).not.toBeInTheDocument();
    expect(screen.getByText("Saban native")).toBeInTheDocument();
  });

  it("does not repeat owner introduction text in the extended biography", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "chad-nuttall" }),
    });
    render(ui);

    expect(screen.getAllByText(/diverse background in leadership/)).toHaveLength(2);
    expect(screen.getByText(/serving with the 1st Infantry Division/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Diamond Rock" })).toHaveAttribute("href", "/dive-sites/diamond-rock");
  });


  it("renders Chad's grouped credential links, expansion control, and credential schema", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "chad-nuttall" }),
    });
    const { container } = render(ui);

    expect(screen.getByRole("heading", { name: "Professional Diving Credentials" })).toBeInTheDocument();
    expect(screen.getByText(
      "Chad holds professional instructor and technical diving qualifications through SDI and TDI. Select a qualification to view its official verification document."
    )).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Instructor qualifications" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("heading", { name: "Diver qualifications" }).length).toBeGreaterThan(0);
    expect(screen.getByText("Show 8 additional qualifications")).toBeInTheDocument();
    expect(screen.queryByText(/independently verify/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /View Verification Letter \(PDF\)/ })).toHaveLength(16);
    expect(screen.getAllByText(/^Completed /)).toHaveLength(16);

    const openWater = screen.getByRole("link", { name: /Open Water Scuba Diver Instructor/ });
    expect(openWater).toHaveAttribute(
      "href",
      "/documents/credentials/chad-nuttall/open-water-scuba-diver-instructor.pdf"
    );
    expect(openWater).toHaveAttribute("target", "_blank");
    expect(openWater).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.getByRole("link", { name: /Decompression Procedures Diver/ })).toHaveAttribute(
      "href",
      "/documents/credentials/chad-nuttall/decompression-procedures-diver.pdf"
    );
    expect(screen.getByRole("link", { name: /Dive Experience Leader/ })).toBeInTheDocument();
    expect(container.querySelector("details")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Articles and Resources" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Diving with Sea Saba" })).toHaveAttribute("href", "/diving");
    expect(screen.queryByText(/Written by Chad Nuttall/)).not.toBeInTheDocument();
    expect(screen.queryByText("SDI Open Water Scuba Diver Instructor")).not.toBeInTheDocument();
    expect(screen.getByText("FAA Airframe and Powerplant certification")).toBeInTheDocument();

    const person = jsonLdBlocks(container).find((block) => block["@type"] === "Person")!;
    expect(person.knowsAbout).toEqual([
      "Scuba diving in Saba",
      "Scuba instruction",
      "Technical diving",
      "Underwater photography",
    ]);
    const credentials = person.hasCredential as Record<string, unknown>[];
    expect(credentials).toHaveLength(16);
    expect(credentials.map((credential) => credential.name)).toContain("Open Water Scuba Diver Instructor");
    expect(credentials.find((credential) => credential.name === "Advanced Nitrox Diver")).toMatchObject({
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "Diver certification",
      recognizedBy: { "@type": "Organization", name: "Technical Diving International" },
      url: "https://www.seasaba.com/documents/credentials/chad-nuttall/advanced-nitrox-diver.pdf",
    });
  });

  it("omits the credentials section for staff without credential data", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "jake-mulford" }),
    });
    render(ui);

    expect(screen.queryByRole("heading", { name: "Professional Diving Credentials" })).not.toBeInTheDocument();
  });

  it("uses verified full names and portrait photography for established crew", async () => {
    const ui = await TeamMemberPage({
      params: Promise.resolve({ slug: "otto-de-vries" }),
    });
    render(ui);

    expect(screen.getByRole("heading", { level: 1, name: "Otto de Vries" })).toBeInTheDocument();
    expect(screen.getByAltText("Otto de Vries, Dive Instructor, Captain & Saba Diving Pioneer at Sea Saba")).toBeInTheDocument();
    expect(screen.getByText("Became Sea Saba's first employee in 1985")).toBeInTheDocument();
    expect(screen.getByText("Became Saba's first local dive instructor in 1988")).toBeInTheDocument();
  });

  it("renders approved long-form Drive biographies for established crew", async () => {
    const cases = [
      ["mel", /grand comeback in April 2026/],
      ["aaron-smith", /nothing else quite like it in this part of the world/],
      ["lenny", /Trench Town, Sandy Bay/],
      ["robins", /Club Med, Moulin Sur Mer, and Marina Blue/],
      ["julijana", /Smurf Village/],
    ] as const;

    for (const [slug, text] of cases) {
      const ui = await TeamMemberPage({
        params: Promise.resolve({ slug }),
      });
      render(ui);
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
  });
});
