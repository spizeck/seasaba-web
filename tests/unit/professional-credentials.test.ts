import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { FACILITY_ACCREDITATIONS } from "@/data/operations";
import { TEAM_MEMBER_BY_SLUG } from "@/data/team";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry) ? [path] : [];
  });
}

describe("professional credential source data", () => {
  it("contains exactly sixteen unique verified credential URLs for Chad", () => {
    const credentials = TEAM_MEMBER_BY_SLUG["chad-nuttall"]?.credentials ?? [];
    expect(credentials).toHaveLength(16);
    expect(new Set(credentials.map((credential) => credential.verificationUrl)).size).toBe(16);
    expect(credentials.filter((credential) => credential.featured)).toHaveLength(8);
    expect(credentials.map((credential) => credential.title)).toEqual(
      expect.arrayContaining([
        "Open Water Scuba Diver Instructor",
        "Air Fill Station Technician Instructor",
        "Advanced Nitrox Diver",
        "Decompression Procedures Diver",
        "Deep Diving Instructor",
        "Drift Diving Instructor",
        "Computer Nitrox Instructor",
        "Search and Recovery Diving Instructor",
        "SDI Sidemount Diver",
        "Underwater Photography Instructor",
        "Snorkeling Instructor",
        "Lionfish Eradication Diver Instructor",
        "Advanced Buoyancy Instructor",
        "Boat Diving Instructor",
        "Night-Limited Visibility Diving Instructor",
        "Dive Experience Leader",
      ])
    );
  });

  it("separates instructor and non-instructor qualifications by actual title", () => {
    const credentials = TEAM_MEMBER_BY_SLUG["chad-nuttall"]?.credentials ?? [];

    expect(credentials.filter((credential) => credential.title.includes("Instructor"))).toHaveLength(12);
    expect(credentials.filter((credential) => credential.title.endsWith("Diver"))).toHaveLength(3);
    expect(credentials.filter((credential) => credential.title === "Dive Experience Leader")).toHaveLength(1);
    expect(
      credentials.filter(
        (credential) =>
          !credential.title.includes("Instructor") &&
          !credential.title.endsWith("Diver") &&
          credential.title !== "Dive Experience Leader"
      )
    ).toHaveLength(0);
  });

  it("references sixteen exact local verification-letter copies with completion dates", () => {
    const credentials = TEAM_MEMBER_BY_SLUG["chad-nuttall"]?.credentials ?? [];
    const letters = credentials.filter((credential) => credential.verificationType === "verification-letter");

    expect(letters).toHaveLength(16);
    expect(credentials.filter((credential) => credential.verificationType === "certification-page")).toHaveLength(0);
    for (const credential of letters) {
      expect(credential.verificationUrl).toMatch(/^\/documents\/credentials\/chad-nuttall\/[a-z0-9-]+\.pdf$/);
      expect(credential.completionDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const path = join("public", credential.verificationUrl);
      expect(existsSync(path)).toBe(true);
      expect(readFileSync(path).subarray(0, 5).toString("latin1")).toBe("%PDF-");
    }
    expect(credentials.find((credential) => credential.title === "Dive Experience Leader")).toMatchObject({
      verificationType: "verification-letter",
      completionDate: "2024-02-06",
    });
  });

  it("uses current official accreditation logo assets present in the repository", () => {
    expect(FACILITY_ACCREDITATIONS).toHaveLength(3);
    for (const accreditation of FACILITY_ACCREDITATIONS) {
      expect(accreditation.logo.src).toMatch(/^\/images\/brand\//);
      expect(existsSync(join("public", accreditation.logo.src))).toBe(true);
      expect(accreditation.logo.width).toBeGreaterThan(0);
      expect(accreditation.logo.height).toBeGreaterThan(0);
    }
  });

  it("does not introduce prohibited eLearning purchase referral links", () => {
    const source = ["app", "components", "data", "lib"]
      .flatMap((dir) => sourceFiles(dir))
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");

    expect(source).not.toContain("type=SDI");
    expect(source).not.toContain("type=TDI");
    expect(source).not.toContain("type=FRTI");
    expect(source).not.toContain("type=ERDI");
    expect(source).not.toContain("type=PFI");
  });
});
