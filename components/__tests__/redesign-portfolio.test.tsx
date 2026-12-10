import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";

vi.mock("@/lib/api", () => ({ fetchContent: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/portofoliu" }));

import * as api from "@/lib/api";
import { SiteContentProvider } from "@/lib/siteContent";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { projects as defaultProjects } from "@/lib/content";
import { PortfolioView } from "@/components/redesign/portfolio/PortfolioView";
import { gridLayout, spans, toPfProject } from "@/components/redesign/portfolio/model";

beforeEach(() => {
  window.localStorage.clear();
  vi.mocked(api.fetchContent).mockReset();
  vi.mocked(api.fetchContent).mockRejectedValue(new Error("offline"));
});

function renderPage(locale: "ro" | "en" = "ro") {
  return render(
    <LanguageProvider initialLocale={locale}>
      <SiteContentProvider>
        <PortfolioView />
      </SiteContentProvider>
    </LanguageProvider>,
  );
}

function gridCards(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(".pf-grid > article.pcard"));
}

describe("redesign /portofoliu", () => {
  it("renders every project of the content store as a card, with the chip counts", () => {
    const { container } = renderPage();
    const cards = gridCards(container);
    expect(cards).toHaveLength(defaultProjects.length);
    for (const p of defaultProjects) {
      const card = container.querySelector(`[data-card="${p.id}"]`) as HTMLElement;
      expect(within(card).getByRole("heading", { name: p.name })).toBeInTheDocument();
    }
    expect(cards.every((c) => !c.hidden)).toBe(true);
    const all = screen.getByRole("button", { name: /^Toate/ });
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(within(all).getByText(String(defaultProjects.length))).toBeInTheDocument();
    // Public projects link out; private ones don't.
    const biz = container.querySelector('[data-card="bizcheck"]') as HTMLElement;
    expect(within(biz).getByRole("link")).toHaveAttribute("href", "https://bizcheck.md");
    const crowe = container.querySelector('[data-card="crowe-portal"]') as HTMLElement;
    expect(within(crowe).queryByRole("link")).toBeNull();
    expect(within(crowe).getByText("Privat")).toBeInTheDocument();
  });

  it("filtering by a category changes which cards are visible", () => {
    vi.useFakeTimers();
    try {
      const { container } = renderPage();
      const chip = screen.getByRole("button", { name: /^Programe interne/ });
      act(() => {
        fireEvent.click(chip);
      });
      act(() => {
        vi.runAllTimers();
      });
      expect(chip).toHaveAttribute("aria-pressed", "true");
      const visible = gridCards(container)
        .filter((c) => !c.hidden)
        .map((c) => c.dataset.card);
      expect(visible).toEqual(["docusafe", "crowe-portal", "statistic"]);
      // Featured viewer and its counter follow the filter.
      expect(container.querySelector(".pf-count")?.textContent).toBe("01 / 03");
      expect(container.querySelector(".pf-info__name")?.textContent).toBe("DocuSafe");
      expect(container.querySelector("[data-pf-status]")?.textContent).toBe(
        "3 proiecte afișate în „Programe interne”",
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("speaks English under /en", () => {
    renderPage("en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Portfolio.");
    expect(screen.getByRole("link", { name: /Get a quote/ })).toBeInTheDocument();
  });

  it("closes the grid's last row without holes", () => {
    expect(spans(9)).toEqual([4, 2, 2, 2, 2, 2, 4, 3, 3]);
    expect(spans(3)).toEqual([2, 2, 2]);
    expect(spans(4)).toEqual([4, 2, 3, 3]);
    // tablet 2-col grid: with 9 cards the ninth is the odd one out and takes the full row
    expect(gridLayout(9).map((l) => l.solo)).toEqual([false, false, false, false, false, false, false, false, true]);
    expect(gridLayout(1)[0]).toEqual({ span: 6, wide: true, solo: false });
  });

  it("never turns a non-http project url into a link", () => {
    const p = toPfProject(
      {
        ...defaultProjects[0],
        id: "x",
        url: "javascript:alert(1)",
      },
      "ro",
    );
    expect(p.href).toBeNull();
    expect(p.status).toBe("private");
  });
});
