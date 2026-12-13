/**
 * /contacts (components/connect/ContactsView.tsx) and the header it shares with /feedback. The
 * e-mail and the networks are the admin's; a network without a web address must not be rendered.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { Locale } from "@/lib/i18n/locales";
import type { SiteData } from "@/lib/siteContent";

const nav = vi.hoisted(() => ({ pathname: "/contacts", replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ replace: nav.replace, push: vi.fn(), prefetch: vi.fn() }),
}));

const site = vi.hoisted(() => ({ override: {} as Partial<SiteData> }));
vi.mock("@/lib/siteContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteContent")>();
  return { ...actual, useSiteContent: () => ({ ...actual.defaultSiteData, ...site.override }) };
});

import { ConnectHeader } from "@/components/connect/ConnectHeader";
import { ContactsView } from "@/components/connect/ContactsView";

afterEach(() => {
  site.override = {};
  nav.pathname = "/contacts";
});

const renderPage = (locale: Locale = "ro") =>
  render(
    <LanguageProvider initialLocale={locale}>
      <ConnectHeader />
      <main id="main">
        <ContactsView />
      </main>
    </LanguageProvider>,
  );

describe("e-mail", () => {
  it("is the admin's first e-mail contact, as mailto links", () => {
    site.override = {
      contacts: [
        { id: "p", type: "phone", value: "+373 22 000 000" },
        { id: "e", type: "email", value: " salut@exemplu.md " },
        { id: "e2", type: "email", value: "alt@exemplu.md" },
      ],
    };
    renderPage();
    expect(screen.getByRole("link", { name: "salut@exemplu.md" })).toHaveAttribute("href", "mailto:salut@exemplu.md");
    expect(screen.getByRole("link", { name: "Scrie-ne un email" })).toHaveAttribute("href", "mailto:salut@exemplu.md");
  });

  it("without one there is no card", () => {
    site.override = { contacts: [{ id: "p", type: "phone", value: "+373 22 000 000" }] };
    renderPage();
    expect(screen.queryByText("Email")).toBeNull();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});

describe("social networks", () => {
  it("come in the mockup's order and skip anything without a web address", () => {
    site.override = {
      socials: [
        { id: "l", type: "linkedin", url: "https://linkedin.com/company/x" },
        { id: "v", type: "viber", url: "viber://chat?number=1" },
        { id: "w", type: "whatsapp", url: "https://wa.me/1" },
        { id: "f", type: "facebook", url: "" },
        { id: "t", type: "tiktok", url: "javascript:alert(1)" },
        { id: "i", type: "instagram", url: " https://instagram.com/x " },
      ],
    };
    renderPage();
    const section = screen.getByRole("region", { name: "Rețele sociale" });
    const links = within(section).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "https://instagram.com/x",
      "https://wa.me/1",
      "https://linkedin.com/company/x",
    ]);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(links[0]).toHaveTextContent("IG");
    expect(links[0]).toHaveTextContent("Urmărește-ne");
  });

  it("with no link at all the whole section is gone, heading included", () => {
    site.override = { socials: [{ id: "i", type: "instagram", url: "" }] };
    renderPage();
    expect(screen.queryByText("Rețele sociale")).toBeNull();
    expect(screen.queryByText("Instagram")).toBeNull();
    expect(screen.getByRole("link", { name: /Ai o părere despre noi/ })).toHaveAttribute("href", "/feedback");
  });
});

describe("header", () => {
  it("marks the current tab and keeps the language prefix in its links", () => {
    nav.pathname = "/ru/contacts";
    renderPage("ru");
    expect(screen.getByRole("link", { name: "Контакты" })).toHaveAttribute("aria-current", "page");
    const feedback = screen.getByRole("link", { name: "Отзыв" });
    expect(feedback).toHaveAttribute("href", "/ru/feedback");
    expect(feedback).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Будем на связи.");
    expect(screen.getByRole("link", { name: "Написать письмо" })).toBeInTheDocument();
  });

  it("switches language and moves a prefixed URL along", () => {
    nav.pathname = "/ru/contacts";
    renderPage("ru");
    fireEvent.click(screen.getByRole("button", { name: "Română" }));
    expect(nav.replace).toHaveBeenCalledWith("/contacts", { scroll: false });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hai să ținem legătura.");
  });

  it("offers English only to a visitor already reading in English", () => {
    const { unmount } = renderPage("ro");
    expect(screen.queryByRole("button", { name: "English" })).toBeNull();
    unmount();
    nav.pathname = "/en/contacts";
    renderPage("en");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-current", "true");
  });
});

describe("partners", () => {
  it("links to the owner's three addresses, each in a new tab", () => {
    renderPage();
    const section = screen.getByRole("region", { name: "Partenerii noștri" });
    const links = within(section).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "https://www.crowe.com/ua/crowemikhailenko/en-gb/moldova",
      "https://cgam.md/",
      "https://cgam.md/arena",
    ]);
    links.forEach((a) => {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
    });
  });
});
