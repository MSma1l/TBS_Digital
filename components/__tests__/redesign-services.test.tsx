/**
 * The five service pages of the redesign (/servicii/<slug>).
 *
 * Each page must open with its own H1, show the price the OWNER set in the admin (not a
 * figure baked into the template), draw its own animated stage, and send every call to action
 * somewhere real: the quote form on Home, the projects on the same page, the other services.
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/servicii/produs-digital",
}));

import { ServicePage, splitPrice } from "@/components/redesign/services/ServicePage";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { services as seededServices } from "@/lib/content";
import { SERVICE_ORDER, SERVICE_PAGES, type ServicePageSlug } from "@/lib/redesign/copy/services";
import type { Locale } from "@/lib/i18n/locales";

const STAGE_OF: Record<ServicePageSlug, string> = {
  "produs-digital": "mvp",
  "e-commerce": "shop",
  "automatizare-api": "flow",
  "asistenti-ia": "chat",
  "brand-ui": "board",
};

function renderPage(slug: ServicePageSlug, locale: Locale = "ro") {
  return render(
    <LanguageProvider initialLocale={locale}>
      <ServicePage slug={slug} />
    </LanguageProvider>,
  );
}

/** The H1 without its `{…}` line-keeping markers. */
const plainTitle = (slug: ServicePageSlug, locale: Locale) =>
  SERVICE_PAGES[slug].title[locale].replace(/[{}]/g, "");

describe("redesign service pages", () => {
  it.each(SERVICE_ORDER)("%s renders its H1, its admin price and its own stage", (slug) => {
    const { container } = renderPage(slug);

    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe(`${plainTitle(slug, "ro")}.`);

    const priceId = SERVICE_PAGES[slug].priceServiceId;
    if (priceId) {
      const seeded = seededServices.find((s) => s.id === priceId)!.price.ro;
      const parts = splitPrice(seeded)!;
      const price = screen.getByTestId("service-price");
      expect(within(price).getByText(parts.amount)).toBeTruthy();
    } else {
      expect(screen.queryByTestId("service-price")).toBeNull();
    }

    const stage = screen.getByTestId("service-stage");
    expect(stage.getAttribute("data-stage")).toBe(STAGE_OF[slug]);
    expect(stage.getAttribute("role")).toBe("img");
    expect(stage.getAttribute("aria-label")).toBe(SERVICE_PAGES[slug].stageLabel.ro);
    expect(container.querySelector(`.svc.svc--${SERVICE_PAGES[slug].tone}`)).not.toBeNull();
  });

  it("shows the prototype prices from the seeded admin services", () => {
    const amounts: Record<string, string> = {};
    for (const slug of SERVICE_ORDER) {
      const { unmount } = renderPage(slug);
      amounts[slug] = screen.queryByTestId("service-price")?.querySelector("b")?.textContent ?? "";
      unmount();
    }
    expect(amounts).toEqual({
      "produs-digital": "150€",
      "e-commerce": "550€",
      "automatizare-api": "150€",
      "asistenti-ia": "150€",
      "brand-ui": "",
    });
  });

  it("points every action somewhere real", () => {
    renderPage("e-commerce");
    const quotes = screen.getAllByRole("link", { name: /Cere ofertă/ });
    expect(quotes.length).toBe(2);
    quotes.forEach((a) => expect(a.getAttribute("href")).toBe("/#oferta"));
    expect(screen.getByRole("link", { name: /Toate serviciile/ }).getAttribute("href")).toBe("/#servicii");
    expect(screen.getByRole("link", { name: "Vezi proiectele relevante" }).getAttribute("href")).toBe("#proiecte");
    expect(document.getElementById("proiecte")).not.toBeNull();

    const others = screen.getByRole("navigation", { name: "Alte direcții" });
    const hrefs = within(others)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([
      "/servicii/produs-digital",
      "/servicii/automatizare-api",
      "/servicii/asistenti-ia",
      "/servicii/brand-ui",
    ]);
  });

  it("lists the page's real projects, with external links opening safely", () => {
    renderPage("automatizare-api");
    const names = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(names).toEqual(expect.arrayContaining(["Crowe Portal", "DocuSafe", "Statistic"]));
    renderPage("brand-ui");
    const link = screen.getAllByRole("link", { name: /balloonsbreeze\.md/ })[0];
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("speaks the visitor's language", () => {
    renderPage("asistenti-ia", "en");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(`${plainTitle("asistenti-ia", "en")}.`);
    expect(screen.getByTestId("service-price").textContent).toContain("from");
    expect(screen.getAllByRole("link", { name: /Get a quote/ }).length).toBe(2);
  });

  it("splits a price into its words and its figure", () => {
    expect(splitPrice("de la 150€")).toEqual({ prefix: "de la", amount: "150€" });
    expect(splitPrice("от 1 500€")).toEqual({ prefix: "от", amount: "1 500€" });
    expect(splitPrice("...")).toBeNull();
  });
});
