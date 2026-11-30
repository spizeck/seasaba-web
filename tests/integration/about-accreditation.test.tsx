import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import AboutPage from "@/app/(en)/(content)/about/page";
import { FACILITY_ACCREDITATIONS, FACILITY_DIRECTORY_URL } from "@/data/operations";

describe("about page professional training accreditations", () => {
  it("renders consistent semantic accreditation cards without visible list markers", () => {
    render(<AboutPage />);

    const heading = screen.getByRole("heading", {
      name: "Professional Training Accreditations",
    });
    const section = heading.closest("section");
    expect(section).not.toBeNull();

    const scoped = within(section as HTMLElement);
    const list = section!.querySelector("ul");
    expect(list).not.toBeNull();
    expect(list).toHaveClass("list-none", "pl-0");
    expect(list!.children).toHaveLength(3);

    for (const accreditation of FACILITY_ACCREDITATIONS) {
      expect(
        scoped.getByText(`${accreditation.shortName} ${accreditation.designation}`)
      ).toBeInTheDocument();
      expect(scoped.getByText(accreditation.organization)).toBeInTheDocument();
    }

    const logos = section!.querySelectorAll("img");
    expect(logos).toHaveLength(3);
    for (const logo of logos) {
      expect(logo).toHaveAttribute("alt", "");
      expect(logo.className).toContain("object-contain");
    }

    expect(
      scoped.getByRole("link", { name: "official SDI/TDI dive center directory" })
    ).toHaveAttribute("href", FACILITY_DIRECTORY_URL);
  });
});
