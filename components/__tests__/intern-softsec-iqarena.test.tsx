import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import SoftSecurityLanding from "@/components/intern/products/SoftSecurityLanding";
import IqArenaLanding from "@/components/intern/products/IqArenaLanding";
import { SOFT_SECURITY_COPY, STUDIO_CONTACT_COPY } from "@/lib/intern/copy/soft-security";
import { IQ_ARENA_COPY } from "@/lib/intern/copy/iq-arena";
import { INTERN_PRODUCTS } from "@/lib/intern/products";

/*
 * The Soft Security and IQ-Arena landings (/intern/soft-security, /intern/iq-arena): every
 * in-page anchor lands on a real section, "← Studio" and the footer keep the language prefix,
 * the CTAs go where they should (a demo email; the store buttons never invent a URL), and the
 * copy exists in all three languages.
 */

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/intern",
}));

// next/font is a compile-time transform; in a unit test it is just a class + a variable name.
vi.mock("next/font/google", () => {
  const font = () => ({ className: "font", variable: "font-var", style: { fontFamily: "serif" } });
  return { DM_Serif_Display: font, Playfair_Display: font };
});

type Loc = "ro" | "ru" | "en";
const renderIn = (ui: React.ReactNode, locale: Loc = "ro") =>
  render(<LanguageProvider initialLocale={locale}>{ui}</LanguageProvider>);

/** Every `#id` link on the page points at an element that exists. */
function expectAnchorsResolve(container: HTMLElement) {
  const anchors = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  expect(anchors.length).toBeGreaterThan(0);
  for (const a of anchors) {
    const id = a.getAttribute("href")!.slice(1);
    expect(container.querySelector(`[id="${id}"]`), `#${id}`).not.toBeNull();
  }
}

describe("Soft Security landing", () => {
  it("renders the design's sections in Romanian with working in-page anchors", () => {
    const { container } = renderIn(<SoftSecurityLanding />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(SOFT_SECURITY_COPY.hero.title.ro);
    for (const h of [
      SOFT_SECURITY_COPY.features.title.ro,
      SOFT_SECURITY_COPY.checks.title.ro,
      SOFT_SECURITY_COPY.steps.title.ro,
      SOFT_SECURITY_COPY.cta.title.ro,
      STUDIO_CONTACT_COPY.title.ro,
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: h })).toBeInTheDocument();
    }
    expect(screen.getByRole("img", { name: SOFT_SECURITY_COPY.dashboard.label.ro })).toBeInTheDocument();
    expect(screen.getByText("Lenovo ThinkPad E14")).toBeInTheDocument();
    expect(screen.getAllByText("NB-V07").length).toBeGreaterThan(0);
    expectAnchorsResolve(container);
    expect(container.querySelector("#functii")).not.toBeNull();
    expect(container.querySelector("#cum-functioneaza")).not.toBeNull();
  });

  it("sends every demo CTA to the studio inbox with the product in the subject", () => {
    renderIn(<SoftSecurityLanding />);
    const demos = screen.getAllByRole("link", { name: SOFT_SECURITY_COPY.nav.demo.ro });
    expect(demos.length).toBe(3);
    for (const a of demos) {
      expect(a).toHaveAttribute("href", "mailto:office@tbs.md?subject=Demo%20Soft%20Security");
    }
  });

  it("keeps the language prefix on ← Studio and on the footer's product links", () => {
    renderIn(<SoftSecurityLanding />, "ru");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(SOFT_SECURITY_COPY.hero.title.ru);
    expect(screen.getByRole("link", { name: "Studio" })).toHaveAttribute("href", "/ru/intern");
    const products = screen.getByRole("navigation", { name: STUDIO_CONTACT_COPY.productsLabel.ru });
    for (const p of INTERN_PRODUCTS) {
      expect(within(products).getByRole("link", { name: p.name })).toHaveAttribute("href", `/ru/intern/${p.slug}`);
    }
  });

  it("lists the ten agent checks and the three numbered steps", () => {
    renderIn(<SoftSecurityLanding />, "en");
    for (const c of SOFT_SECURITY_COPY.checks.items) expect(screen.getByText(c.en)).toBeInTheDocument();
    for (const s of SOFT_SECURITY_COPY.steps.items) {
      expect(screen.getByRole("heading", { level: 3, name: s.title.en })).toBeInTheDocument();
    }
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
  });
});

describe("IQ-Arena landing", () => {
  it("renders hero, steps, features and the download call with working anchors", () => {
    const { container } = renderIn(<IqArenaLanding />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(IQ_ARENA_COPY.hero.title.ro);
    expect(screen.getByRole("heading", { level: 2, name: IQ_ARENA_COPY.steps.title.ro })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: IQ_ARENA_COPY.cta.title.ro })).toBeInTheDocument();
    for (const f of IQ_ARENA_COPY.features) {
      expect(screen.getByRole("heading", { level: 3, name: f.title.ro })).toBeInTheDocument();
    }
    expect(screen.getByAltText(IQ_ARENA_COPY.hero.loginAlt.ro)).toHaveAttribute("src", "/intern/iq-arena/phone-login.jpg");
    expect(screen.getByAltText(IQ_ARENA_COPY.hero.joinAlt.ro)).toHaveAttribute("src", "/intern/iq-arena/phone-join.jpg");
    expect(container.querySelector("#cum-se-joaca")).not.toBeNull();
    expect(container.querySelector("#descarca")).not.toBeNull();
    expectAnchorsResolve(container);
  });

  it("never invents a store URL: up top → the download section, below → an email", () => {
    const { container } = renderIn(<IqArenaLanding />);
    const appStore = screen.getAllByRole("link", { name: /App Store/ });
    const play = screen.getAllByRole("link", { name: /Google Play/ });
    expect(appStore.map((a) => a.getAttribute("href"))).toEqual([
      "#descarca",
      expect.stringMatching(/^mailto:office@tbs\.md\?subject=IQ-Arena/),
    ]);
    expect(play.map((a) => a.getAttribute("href"))).toEqual([
      "#descarca",
      expect.stringMatching(/^mailto:office@tbs\.md\?subject=IQ-Arena/),
    ]);
    expect(container.querySelector('a[href^="http"]:not([href^="https://"])')).toBeNull();
  });

  it("switches its copy with the language and keeps the prefix on ← Studio", () => {
    renderIn(<IqArenaLanding />, "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(IQ_ARENA_COPY.hero.title.en);
    expect(screen.getByRole("link", { name: "Studio" })).toHaveAttribute("href", "/en/intern");
    expect(screen.getByRole("link", { name: IQ_ARENA_COPY.nav.how.en })).toHaveAttribute("href", "#cum-se-joaca");
  });
});

describe("landing copy", () => {
  /** Walk a copy object and collect every { ro, ru, en } leaf. */
  function localized(value: unknown, path = "", out: [string, Record<string, unknown>][] = []) {
    if (value && typeof value === "object") {
      const o = value as Record<string, unknown>;
      if ("ro" in o && "ru" in o && "en" in o) out.push([path, o]);
      else for (const [k, v] of Object.entries(o)) localized(v, `${path}.${k}`, out);
    }
    return out;
  }

  it.each([
    ["soft-security", SOFT_SECURITY_COPY],
    ["studio contact", STUDIO_CONTACT_COPY],
    ["iq-arena", IQ_ARENA_COPY],
  ])("%s has every field in ro, ru and en", (_name, copy) => {
    const fields = localized(copy);
    expect(fields.length).toBeGreaterThan(5);
    for (const [path, f] of fields) {
      for (const lang of ["ro", "ru", "en"]) {
        expect(typeof f[lang] === "string" && (f[lang] as string).trim().length > 0, `${path}.${lang}`).toBe(true);
      }
    }
  });
});
