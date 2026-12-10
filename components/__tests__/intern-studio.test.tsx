import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { Locale } from "@/lib/i18n/locales";
import { INTERN_PRODUCTS } from "@/lib/intern/products";
import { studioCopy } from "@/lib/intern/copy/studio";
import { localePath } from "@/components/intern/shared/links";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/intern",
}));
// next/font is a compile-time loader; outside Next it only has to hand back a class name.
vi.mock("next/font/google", () => ({
  Playfair_Display: () => ({ className: "serif", variable: "serif-var" }),
}));

const { default: StudioPage } = await import("@/components/intern/studio/StudioPage");
const { default: InternLangSelect } = await import("@/components/intern/InternLangSelect");

const withLocale = (locale: Locale, ui: ReactNode) =>
  render(<LanguageProvider initialLocale={locale}>{ui}</LanguageProvider>);

beforeEach(() => {
  replace.mockClear();
  window.history.replaceState(null, "", "/intern");
});

describe("/intern contract", () => {
  it("lists the six products with the agreed slugs and Romanian taglines", () => {
    expect(INTERN_PRODUCTS.map((p) => p.slug)).toEqual([
      "crowe-portal",
      "imobiliar",
      "soft-security",
      "iq-arena",
      "ultimul-loc",
      "atelier",
    ]);
    for (const p of INTERN_PRODUCTS) {
      expect(p.tagline.ro && p.tagline.ru && p.tagline.en).toBeTruthy();
      expect(p.description.ro && p.description.ru && p.description.en).toBeTruthy();
    }
  });

  it("builds locale-prefixed paths", () => {
    expect(localePath("ro", "/intern/atelier")).toBe("/intern/atelier");
    expect(localePath("ru", "/intern/atelier")).toBe("/ru/intern/atelier");
    expect(localePath("en", "/#servicii")).toBe("/en#servicii");
    expect(localePath("ru", "/")).toBe("/ru");
  });
});

describe("Studio page", () => {
  it("renders the Romanian design copy and links every product to its landing", () => {
    withLocale("ro", <StudioPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Software care se simte bine în mână.",
    );
    for (const p of INTERN_PRODUCTS) {
      const links = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === `/intern/${p.slug}`);
      // chip, shelf, showcase card and footer
      expect(links.length).toBeGreaterThanOrEqual(4);
    }
    expect(screen.getByRole("link", { name: /Servicii pentru clienți/ })).toHaveAttribute("href", "/#servicii");
    expect(screen.getByRole("link", { name: "Discută un proiect" })).toHaveAttribute("href", "/#oferta");
  });

  it("links the eight service chips to real /servicii pages", () => {
    withLocale("ro", <StudioPage />);
    const section = screen.getByRole("heading", { name: studioCopy.services.title.ro }).closest("section")!;
    const links = within(section).getAllByRole("link");
    expect(links).toHaveLength(8);
    for (const a of links) expect(a.getAttribute("href")).toMatch(/^\/servicii\/[a-z-]+$/);
  });

  it("uses real contact data and never a placeholder", () => {
    withLocale("ro", <StudioPage />);
    expect(screen.getAllByRole("link", { name: /office@tbs\.md/ }).length).toBeGreaterThan(0);
    expect(document.querySelector('a[href="tel:+37360417671"]')).not.toBeNull();
    expect(document.body.textContent).not.toMatch(/\[Pagina firmei\]|\[@utilizator\]|QR /);
  });

  it("speaks Russian with prefixed links under /ru", () => {
    withLocale("ru", <StudioPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(studioCopy.hero.title.ru);
    expect(document.querySelector('a[href="/ru/intern/iq-arena"]')).not.toBeNull();
  });
});

describe("InternLangSelect", () => {
  it("switches the language and keeps the /intern path under the new prefix", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/intern/atelier");
    withLocale("ro", <InternLangSelect />);
    await user.click(screen.getByRole("button", { expanded: false }));
    await user.click(screen.getByRole("button", { name: /Русский/ }));
    expect(replace).toHaveBeenCalledWith("/ru/intern/atelier", { scroll: false });
    expect(document.documentElement.lang).toBe("ru");
  });

  it("drops the prefix when going back to Romanian", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/en/intern");
    withLocale("en", <InternLangSelect />);
    await user.click(screen.getByRole("button", { expanded: false }));
    await user.click(screen.getByRole("button", { name: /Română/ }));
    expect(replace).toHaveBeenCalledWith("/intern", { scroll: false });
  });
});
