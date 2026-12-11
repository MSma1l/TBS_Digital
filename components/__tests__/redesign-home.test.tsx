/**
 * The redesigned home page (app/(site)/page.tsx + components/redesign/home/*).
 *
 *   1. every section of the prototype renders, in order, with the admin's content
 *      (service prices, projects, team, partners) rather than hardcoded copies;
 *   2. the calculator's live estimate follows the chosen project type;
 *   3. the request reaches the REAL submit path only when valid — trimmed fields, consent,
 *      the chosen type/options in the payload — and a failure is shown, not swallowed.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mockSearch),
  usePathname: () => "/",
}));
let mockSearch = "";

// Only the network is mocked; validation (@/lib/validation) stays real.
vi.mock("@/lib/api", () => ({
  submitContact: vi.fn(),
  isNetworkError: vi.fn(() => false),
  mediaUrl: (p: string) => p,
  ApiError: class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
      super(message);
      this.status = status;
    }
  },
}));

import * as api from "@/lib/api";
import Home from "@/app/(site)/page";
import { Calculator } from "@/components/redesign/home/Calculator";
import { defaultSiteData } from "@/lib/siteContent";

// jsdom has no canvas; the MVP particles simply skip drawing.
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement["getContext"];

const submit = vi.mocked(api.submitContact);

/* Prices come from the admin's services; derive expectations from the seed, not literals. */
const priceOf = (id: string) => defaultSiteData.services.find((s) => s.id === id)!.price.ro;
const amountOf = (id: string) => Number(/\d+/.exec(priceOf(id))![0]);

beforeEach(() => {
  mockSearch = "";
  submit.mockReset();
});

describe("redesign home — sections", () => {
  it("renders the prototype's sections in order, wrapped in .home", () => {
    const { container } = render(<Home />);
    const home = container.querySelector("main#main > .home")!;
    expect(home).not.toBeNull();
    const headings = Array.from(home.querySelectorAll("h1, h2")).map((h) => h.id);
    expect(headings).toEqual([
      "hero-title",
      "pb-title",
      "sv-title",
      "mvp-title",
      "wk-title",
      "ap-title",
      "tm-title",
      "pr-title",
      "seo-title",
      "of-title",
      "pt-title",
    ]);
    for (const id of ["servicii", "lucrari", "despre", "echipa", "oferta", "parteneri"]) {
      expect(home.querySelector(`#${id}`)).not.toBeNull();
    }
    expect(screen.queryByText(/Prototip: formularul nu trimite date/)).toBeNull();
  });

  it("uses the admin's content: shelf prices, the projects, the team and the partners", () => {
    const { container } = render(<Home />);
    const shelf = container.querySelector("#servicii")!;
    const ecommerce = within(shelf as HTMLElement).getByText("E-commerce").closest("a")!;
    expect(ecommerce).toHaveAttribute("href", "/servicii/e-commerce");
    expect(within(ecommerce).getByText(priceOf("shop"))).toBeInTheDocument();

    const works = container.querySelector("#lucrari")!;
    expect(works.querySelectorAll(".work-card")).toHaveLength(defaultSiteData.projects.length);
    // jsdom has no layout, so the scroll position (and the active card) is arbitrary: only the total.
    expect(works.querySelector(".works__count")!.textContent).toMatch(
      new RegExp(`/ ${String(defaultSiteData.projects.length).padStart(2, "0")}$`),
    );
    expect(within(works as HTMLElement).getByText("Vezi toate proiectele")).toHaveAttribute("href", "/portofoliu");

    const team = container.querySelector("#echipa")!;
    for (const m of defaultSiteData.team) expect(within(team as HTMLElement).getByText(m.name)).toBeInTheDocument();

    const partners = container.querySelector("#parteneri")!;
    expect(partners.querySelectorAll(".partner")).toHaveLength(defaultSiteData.partners.length);
  });
});

describe("redesign home — calculator", () => {
  it("updates the live estimate with the project type, from the admin's prices", async () => {
    render(<Calculator />);
    const price = screen.getByTestId("calc-price");
    expect(price.textContent).toBe(`${amountOf("site")}€`);
    fireEvent.click(screen.getByRole("radio", { name: /E-commerce/ }));
    await waitFor(() => expect(price.textContent).toBe(`${amountOf("shop")}€`));
  });

  it("preselects the type from ?tip=", () => {
    mockSearch = "tip=crm";
    render(<Calculator />);
    expect(screen.getByRole("radio", { name: /CRM la comandă/ })).toBeChecked();
  });

  it("does not submit an invalid form, and shows why", () => {
    render(<Calculator />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: /Trimite cererea/ }));
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByText("Scrie numele tău și al companiei.")).toBeInTheDocument();
    expect(screen.getByText("Scrie un email valid, ca să-ți putem trimite planul.")).toBeInTheDocument();
    expect(screen.getByText("Bifează acordul ca să putem răspunde.")).toBeInTheDocument();
  });

  it("rejects code in the details field", () => {
    render(<Calculator />);
    fireEvent.change(screen.getByLabelText("Nume și companie"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@example.com" } });
    fireEvent.change(screen.getByLabelText("Adaugă orice detaliu important"), {
      target: { value: "<script>alert(1)</script>" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /Sunt de acord/ }));
    fireEvent.click(screen.getByRole("button", { name: /Trimite cererea/ }));
    expect(submit).not.toHaveBeenCalled();
  });

  it("submits a validated, trimmed payload with consent and the choices", async () => {
    submit.mockResolvedValue(undefined);
    render(<Calculator />);
    // the "what to check first" question is gone from the form
    expect(screen.queryByRole("group", { name: /verifici/ })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: /Aplicație mobilă/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "SEO" }));
    fireEvent.change(screen.getByLabelText("Nume și companie"), { target: { value: "  Ana Pop, SRL  " } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " ana@example.com " } });
    fireEvent.change(screen.getByLabelText(/Telefon/), { target: { value: "+373 60 000 000" } });
    fireEvent.change(screen.getByLabelText("Adaugă orice detaliu important"), { target: { value: " O aplicație de rezervări " } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Sunt de acord/ }));
    fireEvent.click(screen.getByRole("button", { name: /Trimite cererea/ }));

    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    expect(submit).toHaveBeenCalledWith({
      name: "Ana Pop, SRL",
      email: "ana@example.com",
      phone: "+373 60 000 000",
      message: "O aplicație de rezervări\n\nOpțiuni: SEO",
      project: "Aplicație mobilă",
      estimate: priceOf("mobile"),
      consent: true,
    });
    expect(await screen.findByText("Mulțumim, Ana. Cererea a fost trimisă.")).toBeInTheDocument();
  });

  it("shows an error and keeps the form when the API fails", async () => {
    submit.mockRejectedValue(new Error("boom"));
    render(<Calculator />);
    fireEvent.change(screen.getByLabelText("Nume și companie"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@example.com" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Sunt de acord/ }));
    fireEvent.click(screen.getByRole("button", { name: /Trimite cererea/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Cererea nu a putut fi trimisă");
    expect(screen.getByLabelText("Nume și companie")).toHaveValue("Ana");
  });
});
