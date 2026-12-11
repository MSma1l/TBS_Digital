/**
 * The header's "Cere ofertă" dialog (components/redesign/QuoteModal.tsx, opened by SiteHeader):
 *
 *   1. the header button and the menu sheet's CTA open ONE accessible dialog in place — focus
 *      moves in, the page scroll is locked; Escape / × / backdrop close it and hand focus back;
 *   2. required fields (name, valid email, message, consent) block the submit;
 *   3. a valid form reaches the REAL submit path (`submitContact`, mocked here) with a trimmed
 *      payload and the consent flag, and shows the success state; a failure is shown with a
 *      fallback e-mail, not swallowed.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
}));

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
import { SiteHeader } from "@/components/redesign/SiteHeader";
import { __resetScrollLock } from "@/lib/redesign/scrollLock";
import { defaultSiteData } from "@/lib/siteContent";

// jsdom does not implement scrolling; the unlock restores the position with it.
window.scrollTo = (() => {}) as typeof window.scrollTo;

const submit = vi.mocked(api.submitContact);

beforeEach(() => {
  submit.mockReset();
  __resetScrollLock();
  document.documentElement.className = "";
});

function openFromHeader() {
  render(
    <>
      <SiteHeader />
      <main>page</main>
    </>,
  );
  const cta = within(screen.getByRole("banner")).getByRole("button", { name: "Cere ofertă" });
  fireEvent.click(cta);
  return { cta, dialog: screen.getByRole("dialog", { name: "Cere o ofertă" }) };
}

const submitButton = (dialog: HTMLElement) => within(dialog).getByRole("button", { name: /Trimite cererea/ });

describe("QuoteModal", () => {
  it("opens from the header button as a modal dialog, focus inside and scroll locked", () => {
    const { dialog } = openFromHeader();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.documentElement).toHaveClass("is-locked");
    expect(within(dialog).getByRole("link", { name: /Politica de confidențialitate/ })).toHaveAttribute(
      "href",
      "/confidentialitate",
    );
  });

  it("Escape closes it, unlocks the page and returns focus to the trigger", () => {
    const { cta, dialog } = openFromHeader();
    fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.documentElement).not.toHaveClass("is-locked");
    expect(cta).toHaveFocus();
  });

  it("the × button and a backdrop click close it too", () => {
    const { dialog } = openFromHeader();
    fireEvent.click(within(dialog).getByRole("button", { name: "Închide" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: "Cere ofertă" }));
    const again = screen.getByRole("dialog");
    fireEvent.click(again); // inside the panel: stays open
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(again.parentElement!); // the backdrop
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("the menu sheet's CTA closes the menu and opens the same dialog", () => {
    render(
      <>
        <SiteHeader />
        <main>page</main>
      </>,
    );
    const burger = screen.getByRole("button", { name: "Deschide meniul" });
    fireEvent.click(burger);
    const menu = document.getElementById("mobile-menu")!;
    fireEvent.click(within(menu).getByRole("button", { name: /Cere ofertă/ }));
    expect(menu).not.toHaveClass("is-open");
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(document.documentElement).toHaveClass("is-locked");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.documentElement).not.toHaveClass("is-locked");
    expect(burger).toHaveFocus();
  });

  it("blocks the submit until the required fields are valid", () => {
    const { dialog } = openFromHeader();
    fireEvent.click(submitButton(dialog));
    expect(submit).not.toHaveBeenCalled();
    expect(within(dialog).getByText("Scrie-ți numele.")).toBeInTheDocument();
    expect(within(dialog).getByText("Scrie un email valid, ca să-ți putem trimite planul.")).toBeInTheDocument();
    expect(within(dialog).getByText("Scrie câteva cuvinte despre proiect.")).toBeInTheDocument();
    expect(within(dialog).getByText("Bifează acordul ca să putem răspunde.")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Nume")).toHaveAttribute("aria-invalid", "true");
    expect(within(dialog).getByLabelText("Nume")).toHaveFocus();

    // a bad e-mail alone still blocks it
    fireEvent.change(within(dialog).getByLabelText("Nume"), { target: { value: "Ana" } });
    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "ana@" } });
    fireEvent.change(within(dialog).getByLabelText("Mesaj"), { target: { value: "Un site" } });
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /Sunt de acord/ }));
    fireEvent.click(submitButton(dialog));
    expect(submit).not.toHaveBeenCalled();
    expect(within(dialog).getByLabelText("Email")).toHaveFocus();
  });

  it("submits a trimmed payload with consent and the chosen project type, then shows success", async () => {
    submit.mockResolvedValue(undefined);
    const service = defaultSiteData.services[0];
    const { dialog } = openFromHeader();
    fireEvent.change(within(dialog).getByLabelText("Nume"), { target: { value: "  Ana Pop  " } });
    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: " ana@example.com " } });
    fireEvent.change(within(dialog).getByLabelText(/Telefon/), { target: { value: "+373 60 000 000" } });
    fireEvent.change(within(dialog).getByLabelText(/Tip proiect/), { target: { value: service.id } });
    fireEvent.change(within(dialog).getByLabelText("Mesaj"), { target: { value: " Un magazin online " } });
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /Sunt de acord/ }));
    fireEvent.click(submitButton(dialog));

    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    expect(submit).toHaveBeenCalledWith({
      name: "Ana Pop",
      email: "ana@example.com",
      phone: "+373 60 000 000",
      message: "Un magazin online",
      project: service.name.ro,
      consent: true,
    });
    expect(await within(dialog).findByText("Mulțumim, Ana. Cererea a fost trimisă.")).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: /Trimite cererea/ })).toBeNull();
    const closeButtons = within(dialog).getAllByRole("button", { name: "Închide" });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("omits the project when none is chosen, and shows an error with a fallback e-mail on failure", async () => {
    submit.mockRejectedValue(new Error("boom"));
    const { dialog } = openFromHeader();
    fireEvent.change(within(dialog).getByLabelText("Nume"), { target: { value: "Ana" } });
    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "ana@example.com" } });
    fireEvent.change(within(dialog).getByLabelText("Mesaj"), { target: { value: "Salut" } });
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /Sunt de acord/ }));
    fireEvent.click(submitButton(dialog));

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent("Cererea nu a putut fi trimisă");
    expect(within(alert).getByRole("link", { name: "office@tbs.md" })).toHaveAttribute("href", "mailto:office@tbs.md");
    expect(submit.mock.calls[0][0]).not.toHaveProperty("project");
    expect(within(dialog).getByLabelText("Nume")).toHaveValue("Ana");
  });
});
