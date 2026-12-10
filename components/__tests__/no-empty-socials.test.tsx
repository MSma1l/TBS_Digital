import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { SiteData } from "@/lib/siteContent";

/*
 * Owner's rule: on a public page a contact/social element with no admin data is NOT rendered —
 * no QR boxes, no "[Pagina firmei]" / "[@utilizator]" placeholders, no inert "Urmărește"
 * buttons, no empty Telegram or phone row, no wrapper left empty. One component of each
 * contact family is checked: the studio (/intern), Crowe Portal (ContactFooter), Ultimul Loc
 * (StudioContact, also on Atelier), Soft Security (StudioContactFooter, also on IQ-Arena) and
 * the main site's footer.
 */

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/intern",
}));

// next/font is a compile-time loader; outside Next it only has to hand back a class name.
vi.mock("next/font/google", () => {
  const font = () => ({ className: "font", variable: "font-var", style: { fontFamily: "serif" } });
  return { Rubik: font, Playfair_Display: font, DM_Serif_Display: font };
});

// The admin content each test sees: the seed defaults, optionally overridden.
const site = vi.hoisted(() => ({ override: {} as Partial<SiteData> }));
vi.mock("@/lib/siteContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteContent")>();
  return { ...actual, useSiteContent: () => ({ ...actual.defaultSiteData, ...site.override }) };
});

// jsdom has no ResizeObserver (some landings zoom their boards to fit with one).
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const { default: StudioPage } = await import("@/components/intern/studio/StudioPage");
const { default: CrowePortalLanding } = await import("@/components/intern/products/CrowePortalLanding");
const { default: UltimulLocLanding } = await import("@/components/intern/products/UltimulLocLanding");
const { default: SoftSecurityLanding } = await import("@/components/intern/products/SoftSecurityLanding");
const { SiteFooter } = await import("@/components/redesign/SiteFooter");

const LINKEDIN = "https://www.linkedin.com/company/tbs-digital";

afterEach(() => {
  site.override = {};
});

const renderRo = (ui: ReactElement) => render(<LanguageProvider initialLocale="ro">{ui}</LanguageProvider>);

/** The "Contactează-ne" section (never the product content above it, e.g. Soft Security's QR labels). */
function contactSection(): HTMLElement {
  const heading = screen.getByRole("heading", { level: 2, name: "Contactează-ne" });
  return heading.closest("section") as HTMLElement;
}

/** Contact section + every footer of the page: the areas the rule is about. */
function contactAreas(container: HTMLElement): HTMLElement[] {
  return [contactSection(), ...Array.from(container.querySelectorAll<HTMLElement>("footer"))];
}

const PAGES: [string, () => ReactElement][] = [
  ["studio /intern", () => <StudioPage />],
  ["Crowe Portal (ContactFooter)", () => <CrowePortalLanding />],
  ["Ultimul Loc (StudioContact)", () => <UltimulLocLanding />],
  ["Soft Security (StudioContactFooter)", () => <SoftSecurityLanding />],
];

describe.each(PAGES)("%s contact block", (_name, page) => {
  it("with the seed content (no social URLs) draws no social card, QR, placeholder or Telegram row", () => {
    const { container } = renderRo(page());
    for (const area of contactAreas(container)) {
      const text = area.textContent ?? "";
      expect(text).not.toMatch(/QR/i);
      expect(text).not.toContain("[Pagina firmei]");
      expect(text).not.toContain("[@utilizator]");
      expect(text).not.toMatch(/Urmărește|Follow/);
      expect(text).not.toMatch(/LinkedIn|Instagram|Facebook/);
      expect(text).not.toContain("Telegram");
      expect(area.querySelector('[aria-disabled="true"]')).toBeNull();
    }
    // no wrapper (social grid, rows list) left in the markup without items
    const section = contactSection();
    for (const list of Array.from(section.querySelectorAll("ul"))) expect(list.children.length).toBeGreaterThan(0);
    expect(within(section).getByRole("link", { name: /Email/ })).toHaveAttribute("href", "mailto:office@tbs.md");
  });

  it("draws the LinkedIn card and its link once the admin sets a URL — still without a QR box", () => {
    site.override = { socials: [{ id: "s-linkedin", type: "linkedin", url: LINKEDIN }] };
    const { container } = renderRo(page());
    const section = contactSection();
    expect(section.textContent).toContain("LinkedIn");
    const follow = within(section).getByRole("link", { name: /Urmărește/ });
    expect(follow).toHaveAttribute("href", LINKEDIN);
    expect(within(section).queryByText(/Instagram|Facebook|Telegram/)).toBeNull();
    for (const area of contactAreas(container)) expect(area.textContent ?? "").not.toMatch(/QR/i);
  });

  it("hides the phone row when the admin has no phone, and ignores non-http social URLs", () => {
    site.override = {
      contacts: [{ id: "c-email", type: "email", value: "office@tbs.md" }],
      socials: [
        { id: "s-linkedin", type: "linkedin", url: "javascript:alert(1)" },
        { id: "s-telegram", type: "telegram", url: "   " },
      ],
    };
    renderRo(page());
    const section = contactSection();
    expect(section.textContent).not.toMatch(/Telefon/);
    expect(section.textContent).not.toMatch(/LinkedIn|Telegram/);
    expect(section.querySelector('a[href^="tel:"]')).toBeNull();
    expect(section.querySelector('a[href^="javascript:"]')).toBeNull();
  });
});

describe("main site footer", () => {
  it("with the seed content shows no social link, QR or follow button", () => {
    const { container } = renderRo(<SiteFooter />);
    const footer = container.querySelector("footer") as HTMLElement;
    const text = footer.textContent ?? "";
    expect(text).not.toMatch(/QR|Urmărește|Follow|LinkedIn|Telegram|GitHub/);
    expect(footer.querySelector('a[target="_blank"]')).toBeNull();
  });

  it("shows the LinkedIn link once the admin sets it", () => {
    site.override = { socials: [{ id: "s-linkedin", type: "linkedin", url: LINKEDIN }] };
    renderRo(<SiteFooter />);
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", LINKEDIN);
    expect(screen.queryByText(/QR/)).toBeNull();
  });

  it("drops the contact block and the partners column when they have no data", () => {
    site.override = { contacts: [], socials: [], partners: [] };
    const { container } = renderRo(<SiteFooter />);
    expect(container.querySelector(".footer__contact")).toBeNull();
    expect(container.textContent).not.toContain("Parteneri de afaceri");
  });
});
