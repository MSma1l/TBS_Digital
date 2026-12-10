import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { Locale } from "@/lib/i18n/locales";
import CrowePortalLanding from "@/components/intern/products/CrowePortalLanding";
import ImobiliarLanding from "@/components/intern/products/ImobiliarLanding";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/intern",
}));

// jsdom has no ResizeObserver (the hero board zooms itself to fit with one).
class RO {
  observe() {}
  disconnect() {}
  unobserve() {}
}
vi.stubGlobal("ResizeObserver", RO);

function renderIn(locale: Locale, ui: React.ReactElement) {
  return render(<LanguageProvider initialLocale={locale}>{ui}</LanguageProvider>);
}

describe("Crowe Portal landing", () => {
  it("renders the design's headings in Romanian", () => {
    renderIn("ro", <CrowePortalLanding />);
    expect(screen.getByRole("heading", { level: 1, name: "Firma ta lucrează aici. Nu în zece tabele." })).toBeInTheDocument();
    for (const name of [
      "Un portal. Toată firma.",
      "Uneltele zilnice, la un click.",
      "Fiecare vede doar ce îi trebuie.",
      "Mută firma într-un singur loc.",
      "Contactează-ne",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
    for (const name of ["Clienți", "Fin Model", "Rapoarte de vânzări", "Raportul meu", "Bibliotecă", "Asistent AI (RAG)"]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }
  });

  it("points every demo CTA at a mailto and the secondary CTA at the modules", () => {
    renderIn("ro", <CrowePortalLanding />);
    const demos = screen.getAllByRole("link", { name: "Cere un demo" });
    expect(demos).toHaveLength(3);
    for (const a of demos) expect(a).toHaveAttribute("href", "mailto:office@tbs.md?subject=Demo%20Crowe%20Portal");
    expect(screen.getByRole("link", { name: "Vezi modulele" })).toHaveAttribute("href", "#module");
    expect(document.getElementById("module")).not.toBeNull();
    expect(document.getElementById("unelte")).not.toBeNull();
  });

  it("links back to the studio in the active language", () => {
    renderIn("ru", <CrowePortalLanding />);
    const nav = screen.getByRole("navigation", { name: "Навигация Crowe Portal" });
    expect(within(nav).getByRole("link", { name: /Студия/ })).toHaveAttribute("href", "/ru/intern");
    expect(screen.getByRole("heading", { level: 1, name: "Ваша компания работает здесь. А не в десяти таблицах." })).toBeInTheDocument();
  });

  it("switches the previewed role", () => {
    renderIn("ro", <CrowePortalLanding />);
    const contabil = screen.getByRole("button", { name: "Contabil" });
    fireEvent.click(contabil);
    expect(contabil).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Contabil", { selector: "strong" })).toBeInTheDocument();
  });
});

describe("Imobiliar landing", () => {
  it("renders the design's headings and CTAs", () => {
    renderIn("ro", <ImobiliarLanding />);
    expect(screen.getByRole("heading", { level: 1, name: "Casa potrivită nu se pierde într-un grup." })).toBeInTheDocument();
    for (const name of ["Ai căutat vreodată o casă printre mesaje?", "Vinzi sau dai în chirie?", "Contactează-ne"]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
    for (const name of ["Filtre care chiar filtrează", "Tur video", "Vizualizare 3D"]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }
    const mail = "mailto:office@tbs.md?subject=Anun%C8%9B%20Imobiliar";
    expect(screen.getByRole("link", { name: "Publică gratuit" })).toHaveAttribute("href", mail);
    const publish = screen.getAllByRole("link", { name: "Publică anunț" });
    expect(publish.map((a) => a.getAttribute("href"))).toEqual(["#publica", mail]);
    expect(screen.getByRole("link", { name: "Caută" })).toHaveAttribute("href", "#cauta");
    expect(screen.getByRole("link", { name: "De ce noi" })).toHaveAttribute("href", "#de-ce-noi");
  });

  it("filters the sample listings on search", () => {
    renderIn("ro", <ImobiliarLanding />);
    expect(screen.getAllByText(/€/, { selector: "p" })).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Tranzacție"), { target: { value: "rent" } });
    fireEvent.click(screen.getByRole("button", { name: "Caută" }));
    expect(screen.getByText("350 € / lună")).toBeInTheDocument();
    expect(screen.queryByText("74 500 €")).toBeNull();

    fireEvent.change(screen.getByLabelText("Tranzacție"), { target: { value: "sale" } });
    fireEvent.change(screen.getByLabelText("Preț maxim"), { target: { value: "80 000" } });
    fireEvent.click(screen.getByRole("button", { name: "Caută" }));
    expect(screen.getByText("74 500 €")).toBeInTheDocument();
    expect(screen.queryByText("129 000 €")).toBeNull();
  });

  it("speaks English under /en", () => {
    renderIn("en", <ImobiliarLanding />);
    expect(screen.getByRole("heading", { level: 1, name: "The right home doesn't get lost in a group chat." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "List for free" })).toBeInTheDocument();
  });
});
