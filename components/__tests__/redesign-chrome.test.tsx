/**
 * The redesign's site chrome (components/redesign/*, mounted by app/(site)/layout.tsx):
 *
 *   1. header: prototype nav, live prices from the admin services, locale-aware links
 *      (on /ru every internal link keeps the /ru prefix; on Home section links are anchors);
 *   2. mobile menu: burger opens it, the page behind is inert + scroll-locked, Escape closes
 *      it and hands focus back to the burger;
 *   3. footer: real contacts (e-mail, formatted phone, address) and the legal links;
 *   4. assistant: canned answers, no prototype "demo" notes, a real mailto;
 *   5. scroll lock is reference-counted; reveal marks `.reveal` elements, also late ones.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";

let mockPath = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPath,
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
}));

import { SiteHeader } from "@/components/redesign/SiteHeader";
import { SiteFooter } from "@/components/redesign/SiteFooter";
import { AssistantWidget } from "@/components/redesign/AssistantWidget";
import { RevealObserver } from "@/components/redesign/RevealObserver";
import { ServiceIcon, ArrowIcon } from "@/components/redesign/icons";
import { lockScroll, unlockScroll, __resetScrollLock } from "@/lib/redesign/scrollLock";
import { allProjectsCount, formatPhone } from "@/lib/redesign/copy/chrome";

// jsdom does not implement scrolling; the unlock restores the position with it.
window.scrollTo = (() => {}) as typeof window.scrollTo;

beforeEach(() => {
  mockPath = "/";
  __resetScrollLock();
  document.documentElement.className = "";
});

describe("SiteHeader", () => {
  it("renders the prototype nav with the admin's starting prices", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Navigare principală" });
    expect(within(nav).getByRole("button", { name: /Servicii/ })).toHaveAttribute("aria-expanded", "false");
    const ecommerce = within(nav).getByRole("link", { name: /E-commerce/ });
    expect(ecommerce).toHaveAttribute("href", "/servicii/e-commerce");
    expect(ecommerce).toHaveTextContent("de la 550€");
    expect(within(nav).getByRole("link", { name: /Brand & UI/ })).toHaveTextContent("—");
    // Home: section links are plain in-page anchors
    expect(within(nav).getByRole("link", { name: "Despre" })).toHaveAttribute("href", "#despre");
    expect(screen.getAllByRole("link", { name: "Cere ofertă" })[0]).toHaveAttribute("href", "#oferta");
  });

  it("keeps the /ru prefix on every internal link", () => {
    mockPath = "/ru/portofoliu";
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Navigare principală" });
    expect(within(nav).getByRole("link", { name: /E-commerce/ })).toHaveAttribute("href", "/ru/servicii/e-commerce");
    expect(within(nav).getByRole("link", { name: "Despre" })).toHaveAttribute("href", "/ru#despre");
    expect(screen.getAllByRole("link", { name: "Cere ofertă" })[0]).toHaveAttribute("href", "/ru#oferta");
  });

  it("opens a dropdown on click and closes it with Escape", () => {
    render(<SiteHeader />);
    const trigger = screen.getByRole("button", { name: /Companie/ });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("dd-companie")).toHaveClass("is-open");
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("mobile menu: opens, makes the page inert, locks scroll, Escape closes and refocuses", () => {
    render(
      <>
        <SiteHeader />
        <main>page</main>
      </>,
    );
    const burger = screen.getByRole("button", { name: "Deschide meniul" });
    const menu = document.getElementById("mobile-menu")!;
    expect(menu).toHaveAttribute("inert");
    fireEvent.click(burger);
    expect(burger).toHaveAttribute("aria-expanded", "true");
    expect(menu).toHaveClass("is-open");
    expect(menu).not.toHaveAttribute("inert");
    expect(document.documentElement).toHaveClass("menu-open", "is-locked");
    expect(document.querySelector("main")).toHaveAttribute("inert");
    // the sheet: services with prices, company links, the big CTA
    expect(within(menu).getByRole("link", { name: /Produs digital/ })).toHaveTextContent("de la 150€");
    expect(within(menu).getByRole("link", { name: "Lucrări" })).toHaveAttribute("href", "/portofoliu");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(menu).not.toHaveClass("is-open");
    expect(document.documentElement).not.toHaveClass("menu-open");
    expect(document.documentElement).not.toHaveClass("is-locked");
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
    expect(burger).toHaveFocus();
  });
});

describe("SiteFooter", () => {
  it("shows the real contacts and the legal pages", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "office@tbs.md" })).toHaveAttribute("href", "mailto:office@tbs.md");
    expect(screen.getByRole("link", { name: "+373 60 417 671" })).toHaveAttribute("href", "tel:+37360417671");
    expect(screen.getByText("str. A. Șușev 29, Chișinău")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Confidențialitate" })).toHaveAttribute("href", "/confidentialitate");
    expect(screen.getByRole("link", { name: "Cookie-uri" })).toHaveAttribute("href", "/cookies");
    expect(screen.getByRole("link", { name: "Crowe Turcan Mikhailenko" })).toHaveAttribute("href", "#parteneri");
  });
});

describe("AssistantWidget", () => {
  it("answers a canned question and carries no prototype/demo note", () => {
    vi.useFakeTimers();
    render(<AssistantWidget />);
    const fab = screen.getByRole("button", { name: "Deschide Asistent TBS" });
    fireEvent.click(fab);
    expect(fab).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Ce înseamnă un MVP?" }));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText(/Prima versiune a produsului/)).toBeInTheDocument();
    expect(screen.queryByText(/Prototip|demo/i)).toBeNull();
    expect(screen.getByRole("link", { name: "office@tbs.md" })).toHaveAttribute("href", "mailto:office@tbs.md");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(fab).toHaveAttribute("aria-expanded", "false");
    vi.useRealTimers();
  });
});

describe("shared pieces", () => {
  it("scroll lock is reference-counted", () => {
    lockScroll();
    lockScroll();
    unlockScroll();
    expect(document.documentElement).toHaveClass("is-locked");
    unlockScroll();
    expect(document.documentElement).not.toHaveClass("is-locked");
  });

  it("RevealObserver reveals .reveal elements, including ones mounted later", async () => {
    render(
      <>
        <RevealObserver />
        <div className="reveal" data-testid="a" />
      </>,
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(screen.getByTestId("a")).toHaveClass("is-in");
    const late = document.createElement("div");
    late.className = "reveal";
    document.body.appendChild(late);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(late).toHaveClass("is-in");
    late.remove();
  });

  it("icons render the prototype squircle + arrow", () => {
    const { container } = render(
      <>
        <ServiceIcon slug="asistenti-ia" />
        <ArrowIcon />
      </>,
    );
    expect(container.querySelector(".app-icon.app-icon--blue svg")).not.toBeNull();
    expect(container.querySelector("svg.btn__arrow")).not.toBeNull();
  });

  it("formats copy helpers", () => {
    expect(formatPhone("+373 60417671")).toBe("+373 60 417 671");
    expect(allProjectsCount(9, "ro")).toBe("Toate cele 9 proiecte");
    expect(allProjectsCount(9, "ru")).toBe("Все 9 проектов");
    expect(allProjectsCount(3, "ru")).toBe("Все 3 проекта");
    expect(allProjectsCount(21, "ro")).toBe("Toate cele 21 de proiecte");
  });
});
