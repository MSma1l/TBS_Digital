/**
 * /feedback (components/connect/FeedbackView.tsx): the star input, sending a review, and the live
 * list under it. Only the network is mocked; validation and copy are the real ones.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FeedbackItem, FeedbackPage } from "@/lib/api";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { Locale } from "@/lib/i18n/locales";

vi.mock("next/navigation", () => ({
  usePathname: () => "/feedback",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
}));

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  submitFeedback: vi.fn(),
  fetchFeedback: vi.fn(),
}));

import * as api from "@/lib/api";
import { FeedbackView } from "@/components/connect/FeedbackView";

const submit = vi.mocked(api.submitFeedback);
const fetchPage = vi.mocked(api.fetchFeedback);

const review = (id: string, over: Partial<FeedbackItem> = {}): FeedbackItem => ({
  id,
  rating: 5,
  comment: `Comentariu ${id}`,
  name: `Nume ${id}`,
  created_at: new Date(Date.now() - 5 * 60_000).toISOString(),
  ...over,
});

/** What the "server" currently holds, newest first; every fetch reads it. */
let stored: FeedbackItem[] = [];
const page = (limit: number, offset: number): FeedbackPage => ({
  average: stored.length ? stored.reduce((sum, r) => sum + r.rating, 0) / stored.length : null,
  count: stored.length,
  items: stored.slice(offset, offset + limit),
});

let hidden = false;
const setHidden = (value: boolean) => {
  hidden = value;
  document.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
  stored = [];
  hidden = false;
  Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
  fetchPage.mockImplementation(async (limit = 20, offset = 0) => page(limit, offset));
  submit.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

/** Rendered, with the first answer of the API already in. */
async function renderView(locale: Locale = "ro") {
  const view = render(
    <LanguageProvider initialLocale={locale}>
      <FeedbackView />
    </LanguageProvider>,
  );
  await act(async () => {});
  return view;
}

const star = (name: RegExp) => screen.getByRole("radio", { name });
const send = () => fireEvent.click(screen.getByRole("button", { name: /Trimite feedback/ }));
const cards = () => screen.queryAllByRole("listitem").filter((li) => li.querySelector("time"));

describe("star input", () => {
  it("is a labelled radio group with one option per score", async () => {
    await renderView();
    const group = screen.getByRole("radiogroup", { name: "Cum ne evaluezi?" });
    expect(within(group).getAllByRole("radio")).toHaveLength(5);
    expect(star(/^1 stea, Slab$/)).not.toBeChecked();
    expect(star(/^5 stele, Excelent$/)).not.toBeChecked();
    expect(screen.getByText("Atinge o stea ca să dai o notă")).toBeInTheDocument();
  });

  it("is driven by the arrow keys and says the score in a word", async () => {
    const user = userEvent.setup();
    await renderView();
    await user.click(star(/^3 stele/));
    expect(screen.getByText("În regulă")).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(star(/^4 stele/)).toBeChecked();
    expect(star(/^4 stele/)).toHaveFocus();
    expect(screen.getByText("Bine")).toBeInTheDocument();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(star(/^2 stele/)).toBeChecked();
  });

  it("previews the score under a mouse without choosing it", async () => {
    const { container } = await renderView();
    const lit = () => container.querySelectorAll("label[data-on]").length;
    fireEvent.mouseEnter(star(/^4 stele/).closest("label")!);
    expect(lit()).toBe(4);
    fireEvent.mouseLeave(screen.getByRole("radiogroup"));
    expect(lit()).toBe(0);
    expect(star(/^4 stele/)).not.toBeChecked();
  });
});

describe("sending a review", () => {
  it("asks for a rating first and moves focus to the stars", async () => {
    await renderView();
    send();
    expect(submit).not.toHaveBeenCalled();
    const group = screen.getByRole("radiogroup");
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription(/Alege mai întâi o notă\./);
    expect(group.contains(document.activeElement)).toBe(true);
  });

  it("sends whole stars with trimmed text, thanks, and shows the review at once", async () => {
    submit.mockImplementation(async (input) => {
      const item = review("mine", { ...input, created_at: new Date().toISOString() } as Partial<FeedbackItem>);
      stored = [item, ...stored];
      return item;
    });
    stored = [review("a", { rating: 3 })];
    await renderView();
    await screen.findByText("Comentariu a");

    fireEvent.click(star(/^4 stele/));
    fireEvent.change(screen.getByLabelText("Comentariul tău"), { target: { value: "  Totul <3\nbine " } });
    fireEvent.change(screen.getByLabelText(/Numele tău/), { target: { value: " Ana " } });
    expect(screen.getByText("16/500")).toBeInTheDocument();
    send();

    expect(await screen.findByRole("heading", { name: "Mulțumim pentru feedback!" })).toBeInTheDocument();
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith({ rating: 4, comment: "Totul <3\nbine", name: "Ana" });
    expect(cards()[0]).toHaveTextContent("Ana");
    expect(cards()[0]).toHaveTextContent("chiar acum");
    await waitFor(() => expect(screen.getByText("2 recenzii")).toBeInTheDocument());
    expect(cards()).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Lasă încă o recenzie" }));
    expect(star(/^4 stele/)).not.toBeChecked();
    expect(screen.getByLabelText("Comentariul tău")).toHaveValue("");
    expect(star(/^1 stea/)).toHaveFocus();
  });

  it("refuses HTML before it reaches the API", async () => {
    await renderView();
    fireEvent.click(star(/^5 stele/));
    const comment = screen.getByLabelText("Comentariul tău");
    fireEvent.change(comment, { target: { value: "<script>alert(1)</script>" } });
    send();
    expect(submit).not.toHaveBeenCalled();
    expect(comment).toHaveAttribute("aria-invalid", "true");
    expect(comment).toHaveFocus();
  });

  it.each([
    [429, /mai multe recenzii într-un timp scurt/],
    [500, /Recenzia nu s-a trimis/],
    [0, /Recenzia nu s-a trimis/],
  ])("on a %i it keeps what was typed and never shows the server's words", async (status, message) => {
    submit.mockRejectedValue(new api.ApiError(status, "raw server text"));
    await renderView();
    fireEvent.click(star(/^2 stele/));
    fireEvent.change(screen.getByLabelText("Comentariul tău"), { target: { value: "Aștept" } });
    send();
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByText(/raw server text/)).toBeNull();
    expect(screen.getByLabelText("Comentariul tău")).toHaveValue("Aștept");
    expect(star(/^2 stele/)).toBeChecked();
  });
});

describe("live reviews", () => {
  const tick = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  it("shows a friendly line, and no review, when there are none", async () => {
    await renderView();
    expect(await screen.findByText(/Încă nu sunt recenzii/)).toBeInTheDocument();
    expect(cards()).toHaveLength(0);
  });

  it("adds new reviews and drops deleted ones on the next poll, without duplicates", async () => {
    vi.useFakeTimers();
    stored = [review("a"), review("b", { name: "", rating: 4 })];
    await renderView();
    await tick(0);
    expect(cards()).toHaveLength(2);
    expect(screen.getByText("Anonim")).toBeInTheDocument();
    expect(screen.getByText("4,5")).toBeInTheDocument();
    expect(screen.getAllByText("acum 5 minute")).toHaveLength(2);

    stored = [review("c"), stored[0]];
    await tick(5_000);
    expect(cards().map((li) => li.querySelector("p")?.textContent)).toEqual(["Comentariu c", "Comentariu a"]);
  });

  it("stops in a hidden tab and refreshes the moment it is visible again", async () => {
    vi.useFakeTimers();
    await renderView();
    await tick(0);
    expect(fetchPage).toHaveBeenCalledTimes(1);
    act(() => setHidden(true));
    await tick(60_000);
    expect(fetchPage).toHaveBeenCalledTimes(1);
    stored = [review("late")];
    act(() => setHidden(false));
    await tick(0);
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Comentariu late")).toBeInTheDocument();
  });

  it("never overlaps requests, and stops when the page is left", async () => {
    vi.useFakeTimers();
    let release = () => {};
    fetchPage.mockImplementation((limit = 20, offset = 0) => new Promise((resolve) => (release = () => resolve(page(limit, offset)))));
    const { unmount } = await renderView();
    await tick(12_000);
    expect(fetchPage).toHaveBeenCalledTimes(1);
    release();
    await tick(5_000);
    expect(fetchPage).toHaveBeenCalledTimes(2);
    unmount();
    release();
    await tick(60_000);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("keeps the list and slows down when the API fails", async () => {
    vi.useFakeTimers();
    stored = [review("a")];
    await renderView();
    await tick(0);
    fetchPage.mockRejectedValue(new api.ApiError(0, "x"));
    await tick(5_000);
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Comentariu a")).toBeInTheDocument();
    await tick(9_000);
    expect(fetchPage).toHaveBeenCalledTimes(2);
    await tick(1_000);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it("shows 12, then the next ones by offset, and keeps them live", async () => {
    vi.useFakeTimers();
    stored = Array.from({ length: 15 }, (_, i) => review(`r${i}`));
    await renderView();
    await tick(0);
    expect(cards()).toHaveLength(12);
    fireEvent.click(screen.getByRole("button", { name: "Arată mai multe" }));
    await tick(0);
    expect(fetchPage).toHaveBeenLastCalledWith(12, 12);
    expect(cards()).toHaveLength(15);
    expect(screen.queryByRole("button", { name: "Arată mai multe" })).toBeNull();
    stored = stored.slice(0, 14);
    await tick(5_000);
    expect(cards()).toHaveLength(14);
  });

  it("prints a comment as plain text", async () => {
    stored = [review("x", { comment: "<img src=x onerror=alert(1)>" })];
    const { container } = await renderView();
    expect(await screen.findByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });
});

it("speaks Russian with the mockup's words", async () => {
  stored = [review("a", { name: "" }), review("b")];
  await renderView("ru");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Какие у вас впечатления?");
  expect(screen.getByText("Нажмите на звезду, чтобы поставить оценку")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("Как к вам обращаться?")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Отправить отзыв" })).toBeInTheDocument();
  expect(await screen.findByText("Аноним")).toBeInTheDocument();
  expect(screen.getByText("2 отзыва")).toBeInTheDocument();
  expect(screen.getAllByText("5 минут назад")).toHaveLength(2);
});
