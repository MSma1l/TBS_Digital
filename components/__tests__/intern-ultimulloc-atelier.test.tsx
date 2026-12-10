import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { Locale } from "@/lib/i18n/locales";
import UltimulLocLanding from "@/components/intern/products/UltimulLocLanding";
import AtelierLanding from "@/components/intern/products/AtelierLanding";
import { formatPhone } from "@/components/intern/products/ultimul-loc/StudioContact";
import { ULTIMUL_LOC_COPY } from "@/lib/intern/copy/ultimul-loc";
import { ATELIER_COPY } from "@/lib/intern/copy/atelier";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/intern",
}));

// next/font is a compile-time loader; outside Next it only has to hand back a class name.
vi.mock("next/font/google", () => ({
  Rubik: () => ({ className: "rubik", variable: "font-ul", style: { fontFamily: "Rubik" } }),
}));

function renderIn(locale: Locale, ui: ReactElement) {
  return render(<LanguageProvider initialLocale={locale}>{ui}</LanguageProvider>);
}

/** Every `{ ro, ru, en }` leaf under a copy object. */
function leaves(value: unknown, out: Record<string, string>[] = []): Record<string, string>[] {
  if (Array.isArray(value)) value.forEach((v) => leaves(v, out));
  else if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    if (typeof o.ro === "string" && typeof o.ru === "string" && typeof o.en === "string") {
      out.push(o as Record<string, string>);
    } else Object.values(o).forEach((v) => leaves(v, out));
  }
  return out;
}

describe("Ultimul Loc landing", () => {
  it("renders the design's headings and cards in Romanian", () => {
    renderIn("ro", <UltimulLocLanding />);
    expect(screen.getByRole("heading", { level: 1, name: "Ultimul Loc" })).toBeInTheDocument();
    for (const name of [
      "O seară. O catastrofă. Prea puține locuri.",
      "Un personaj. Șase secrete.",
      "Cine rămâne afară diseară?",
      "Contactează-ne",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
    for (const name of ["Vine alerta", "Discutați și votați", "Vedeți cine a supraviețuit"]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }
    for (const text of ["Chirurg", "Perfectă", "Chitară", "Trusă de prim ajutor", "Păianjeni", "???"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByText("Google Play · în curând")).toBeInTheDocument();
  });

  it("wires the header to in-page anchors and the Studio back-link", () => {
    renderIn("ro", <UltimulLocLanding />);
    const nav = screen.getByRole("navigation", { name: "Secțiunile paginii" });
    expect(within(nav).getByRole("link", { name: "Cum se joacă" })).toHaveAttribute("href", "#cum-se-joaca");
    expect(within(nav).getByRole("link", { name: "Cărțile" })).toHaveAttribute("href", "#cartile");
    expect(within(nav).getByRole("link", { name: "← Studio" })).toHaveAttribute("href", "/intern");
    expect(screen.getByRole("link", { name: "Joacă" })).toHaveAttribute("href", "#joaca");
    expect(screen.getByRole("link", { name: "Creează o cameră →" })).toHaveAttribute("href", "#joaca");
    for (const id of ["cum-se-joaca", "cartile", "joaca"]) expect(document.getElementById(id)).not.toBeNull();
    // no store URL exists yet: the App Store button must not pretend to be a link
    expect(screen.queryByRole("link", { name: "App Store" })).toBeNull();
  });

  it("follows the language, including the Studio link's prefix", () => {
    renderIn("ru", <UltimulLocLanding />);
    expect(screen.getByRole("heading", { level: 2, name: "Один персонаж. Шесть секретов." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Студия" })).toHaveAttribute("href", "/ru/intern");
    expect(screen.getByRole("link", { name: "Crowe Portal" })).toHaveAttribute("href", "/ru/intern/crowe-portal");
  });

  it("ships the game art as local images with alt text", () => {
    renderIn("en", <UltimulLocLanding />);
    const imgs = screen.getAllByRole("img").filter((el) => el.tagName === "IMG");
    expect(imgs.length).toBeGreaterThanOrEqual(5);
    for (const img of imgs) expect(img.getAttribute("src")).toMatch(/^\/intern\/ultimul-loc\/[\w-]+\.webp$/);
  });

  it("has every string in all three languages", () => {
    for (const leaf of leaves(ULTIMUL_LOC_COPY)) {
      expect(leaf.ro.trim()).not.toBe("");
      expect(leaf.ru.trim()).not.toBe("");
      expect(leaf.en.trim()).not.toBe("");
    }
  });
});

describe("Atelier landing", () => {
  it("renders the design's headings in Romanian", () => {
    renderIn("ro", <AtelierLanding />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Conturile tale. Modelele tale. Pe Mac-ul tău." }),
    ).toBeInTheDocument();
    for (const name of [
      "Folosește asistenții pe care îi plătești deja.",
      "Îi spui ce vrei. Agentul face pașii.",
      "Ce construim în continuare?",
      "Contactează-ne",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
    for (const name of ["Mod agent", "Totul rămâne local"]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }
    for (const model of ["ChatGPT", "Claude", "Gemini", "Grok", "Qwen", "Modele locale", "API / altele"]) {
      expect(screen.getByText(model)).toBeInTheDocument();
    }
  });

  it("draws the app window as one labelled picture with the design's sample data", () => {
    renderIn("ro", <AtelierLanding />);
    const win = screen.getByRole("img", { name: "Fereastra aplicației Atelier, cu un proiect deschis" });
    for (const text of ["spicul-auriu", "raport-lunar", "bot-programari", "↳ write_files", "↳ run_command"]) {
      expect(within(win).getAllByText(text).length).toBeGreaterThan(0);
    }
  });

  it("sends every download button to a mailto (no public build URL exists)", () => {
    renderIn("ro", <AtelierLanding />);
    const downloads = screen.getAllByRole("link", { name: "Descarcă pentru Mac" });
    expect(downloads).toHaveLength(3);
    for (const a of downloads) {
      expect(a).toHaveAttribute("href", "mailto:office@tbs.md?subject=Atelier%20pentru%20Mac");
    }
    expect(screen.getByRole("link", { name: "Vezi cum lucrează" })).toHaveAttribute("href", "#mod-agent");
    const nav = screen.getByRole("navigation", { name: "Secțiunile paginii" });
    expect(within(nav).getByRole("link", { name: "Modele" })).toHaveAttribute("href", "#modele");
    expect(within(nav).getByRole("link", { name: "Mod agent" })).toHaveAttribute("href", "#mod-agent");
    expect(within(nav).getByRole("link", { name: "← Studio" })).toHaveAttribute("href", "/intern");
  });

  it("follows the language", () => {
    renderIn("en", <AtelierLanding />);
    expect(screen.getByRole("heading", { level: 1, name: "Your accounts. Your models. On your Mac." })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Download for Mac" })[0]).toHaveAttribute(
      "href",
      "mailto:office@tbs.md?subject=Atelier%20for%20Mac",
    );
    expect(screen.getByRole("link", { name: "← Studio" })).toHaveAttribute("href", "/en/intern");
  });

  it("has every string in all three languages", () => {
    for (const leaf of leaves(ATELIER_COPY)) {
      expect(leaf.ro.trim()).not.toBe("");
      expect(leaf.ru.trim()).not.toBe("");
      expect(leaf.en.trim()).not.toBe("");
    }
  });
});

describe("Studio contact block", () => {
  it("links the phone and e-mail from the site content and hides unset socials", () => {
    renderIn("ro", <AtelierLanding />);
    expect(screen.getByRole("link", { name: /Telefon/ })).toHaveAttribute("href", "tel:+37360417671");
    expect(screen.getByRole("link", { name: /^Email/ })).toHaveAttribute("href", "mailto:office@tbs.md");
    // the default content has no LinkedIn/Instagram/Facebook/Telegram URL: no dead "follow"
    // links and no "[Pagina firmei]" placeholders on a public page
    expect(screen.queryByRole("link", { name: "Urmărește →" })).toBeNull();
    expect(screen.queryByText("[Pagina firmei]")).toBeNull();
    expect(screen.queryByText("Telegram")).toBeNull();
  });

  it("formats a Moldovan number the way the design writes it", () => {
    expect(formatPhone("+373 60417671")).toBe("+(373) 60 417 671");
    expect(formatPhone("+40 721 000 000")).toBe("+40 721 000 000");
  });
});
