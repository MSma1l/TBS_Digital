import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { defaultSiteData } from "@/lib/siteContent";
import { ApiError, type FeedbackItem, type FeedbackPage } from "@/lib/api";

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ApiError: actual.ApiError,
    isNetworkError: actual.isNetworkError,
    isUnauthorized: actual.isUnauthorized,
    mediaUrl: actual.mediaUrl,
    fetchContent: vi.fn(),
    saveContent: vi.fn(),
    login: vi.fn(),
    fetchMe: vi.fn(),
    fetchSubmissions: vi.fn(),
    fetchFeedback: vi.fn(),
    deleteFeedback: vi.fn(),
    getToken: vi.fn(() => "tok"),
    setToken: vi.fn(),
    clearToken: vi.fn(),
  };
});

import * as api from "@/lib/api";
import AdminPage from "@/app/admin-tbs-digital/page";

/** The reviews "on the server", newest first; the API mocks read and change this list. */
let db: FeedbackItem[] = [];

const review = (n: number, over: Partial<FeedbackItem> = {}): FeedbackItem => ({
  id: `f${n}`,
  rating: 5,
  comment: `Comentariu ${n}`,
  name: `Vizitator ${n}`,
  created_at: new Date(Date.UTC(2026, 6, 1, 10, n)).toISOString(),
  ...over,
});
/** `count` reviews, newest (highest number) first. */
const reviews = (count: number) =>
  Array.from({ length: count }, (_, i) => review(count - i));

const pageOf = (limit: number, offset: number): FeedbackPage => ({
  average: db.length ? db.reduce((sum, f) => sum + f.rating, 0) / db.length : null,
  count: db.length,
  items: db.slice(offset, offset + limit),
});

const cards = () => screen.queryAllByRole("article");

async function openFeedback() {
  render(<AdminPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Feedback" }));
}

beforeEach(() => {
  db = [
    review(2, { rating: 4, name: "Ana Pop", comment: "Prima linie\nA doua linie" }),
    review(1, { rating: 5, name: "", comment: "" }),
  ];
  vi.clearAllMocks();
  vi.mocked(api.getToken).mockReturnValue("tok");
  vi.mocked(api.fetchMe).mockResolvedValue({ username: "admin" });
  vi.mocked(api.fetchContent).mockResolvedValue(defaultSiteData);
  vi.mocked(api.fetchSubmissions).mockResolvedValue([]);
  vi.mocked(api.fetchFeedback).mockImplementation(async (limit = 20, offset = 0) =>
    pageOf(limit, offset),
  );
  vi.mocked(api.deleteFeedback).mockImplementation(async (id) => {
    db = db.filter((f) => f.id !== id);
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Admin editor — Feedback tab", () => {
  it("sits right after Cereri and lists the reviews with the average and the total", async () => {
    await openFeedback();
    await screen.findByText("Ana Pop");

    const nav = screen.getByRole("navigation", { name: "Secțiuni admin" });
    const labels = within(nav).getAllByRole("button").map((b) => b.textContent);
    expect(labels.slice(0, 2)).toEqual(["Cereri", "Feedback"]);

    expect(screen.getByText("4,5")).toBeInTheDocument();
    expect(screen.getByText("2 recenzii")).toBeInTheDocument();

    const [first, second] = cards();
    expect(within(first).getByRole("img", { name: "4 din 5 stele" })).toBeInTheDocument();
    expect(first.querySelector("p")?.textContent).toBe("Prima linie\nA doua linie");
    expect(within(second).getByText("Anonim")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /Pagina publică/ });
    expect(link).toHaveAttribute("href", "/feedback");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("is not an editor tab: no Save bar", async () => {
    await openFeedback();
    await screen.findByText("Ana Pop");
    expect(screen.queryByRole("button", { name: "Salvează modificările" })).toBeNull();
  });

  it("renders markup in a comment as plain text", async () => {
    db = [review(1, { comment: "<img src=x onerror=alert(1)>" })];
    await openFeedback();
    expect(await screen.findByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
    expect(cards()[0].querySelector("img")).toBeNull();
  });

  it("says so when there are no reviews", async () => {
    db = [];
    await openFeedback();
    expect(await screen.findByText("Nicio recenzie încă.")).toBeInTheDocument();
  });

  it("shows a load error, and the refresh button recovers from it", async () => {
    vi.mocked(api.fetchFeedback).mockRejectedValueOnce(new ApiError(0, "offline"));
    const user = userEvent.setup();
    await openFeedback();
    expect(await screen.findByText("Serverul nu răspunde. Încearcă din nou.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reîmprospătează/ }));
    expect(await screen.findByText("Ana Pop")).toBeInTheDocument();
    expect(screen.queryByText("Serverul nu răspunde. Încearcă din nou.")).toBeNull();
  });

  it("loads older reviews through the offset", async () => {
    db = reviews(45);
    const user = userEvent.setup();
    await openFeedback();
    await screen.findByText("Vizitator 45");
    expect(cards()).toHaveLength(20);
    expect(screen.getByText("45 de recenzii")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Încarcă mai multe" }));
    await waitFor(() => expect(cards()).toHaveLength(40));
    expect(api.fetchFeedback).toHaveBeenLastCalledWith(20, 20);

    await user.click(screen.getByRole("button", { name: "Încarcă mai multe" }));
    await waitFor(() => expect(cards()).toHaveLength(45));
    expect(screen.queryByRole("button", { name: "Încarcă mai multe" })).toBeNull();
  });

  it("skips and repeats nothing when a review arrives before „Încarcă mai multe”", async () => {
    db = reviews(30);
    const user = userEvent.setup();
    await openFeedback();
    await screen.findByText("Vizitator 30");

    db = [review(31), ...db];
    await user.click(screen.getByRole("button", { name: "Încarcă mai multe" }));
    await waitFor(() => expect(cards()).toHaveLength(31));
    expect(cards().map((c) => c.querySelector("p")?.textContent)).toEqual(
      db.map((f) => f.comment),
    );
  });
});

describe("Admin editor — deleting a review", () => {
  it("asks first, then calls the API and removes the review", async () => {
    const user = userEvent.setup();
    await openFeedback();
    await user.click(await screen.findByRole("button", { name: "Șterge recenzia de la Ana Pop" }));
    expect(screen.getByText("Sigur?")).toBeInTheDocument();
    expect(api.deleteFeedback).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Confirmă" }));
    await waitFor(() => expect(screen.queryByText("Ana Pop")).toBeNull());
    expect(api.deleteFeedback).toHaveBeenCalledWith("f2", "tok");
    expect(screen.getByText("1 recenzie")).toBeInTheDocument();
    // The average is re-read from the server.
    expect(await screen.findByText("5,0")).toBeInTheDocument();
  });

  it("Anulează backs out without deleting", async () => {
    const user = userEvent.setup();
    await openFeedback();
    await user.click(await screen.findByRole("button", { name: "Șterge recenzia de la Ana Pop" }));
    await user.click(screen.getByRole("button", { name: "Anulează" }));
    expect(screen.queryByText("Sigur?")).toBeNull();
    expect(api.deleteFeedback).not.toHaveBeenCalled();
  });

  it.each([
    [404, "Recenzia nu mai există — a fost ștearsă deja."],
    [0, "Serverul nu răspunde. Încearcă din nou."],
    [500, "Nu s-a putut șterge recenzia."],
  ])("keeps the review and explains a failed delete (status %i)", async (status, message) => {
    vi.mocked(api.deleteFeedback).mockRejectedValueOnce(new ApiError(status, "x"));
    const user = userEvent.setup();
    await openFeedback();
    await user.click(await screen.findByRole("button", { name: "Șterge recenzia de la Ana Pop" }));
    await user.click(screen.getByRole("button", { name: "Confirmă" }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByText("Ana Pop")).toBeInTheDocument();
  });

  it("goes back to the login form when the token has expired", async () => {
    vi.mocked(api.deleteFeedback).mockRejectedValueOnce(new ApiError(401, "expired"));
    const user = userEvent.setup();
    await openFeedback();
    await user.click(await screen.findByRole("button", { name: "Șterge recenzia de la Ana Pop" }));
    await user.click(screen.getByRole("button", { name: "Confirmă" }));
    expect(await screen.findByText("Acces restricționat")).toBeInTheDocument();
    expect(api.clearToken).toHaveBeenCalled();
  });
});

describe("Admin editor — Feedback refreshes itself", () => {
  const tick = (ms = 10_000) => act(() => vi.advanceTimersByTimeAsync(ms));
  const click = async (name: string | RegExp) => {
    fireEvent.click(screen.getByRole("button", { name }));
    await tick(0);
  };
  const setVisibility = (state: DocumentVisibilityState) =>
    vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);

  async function openWithFakeTimers() {
    vi.useFakeTimers();
    render(<AdminPage />);
    await tick(0);
    await click("Feedback");
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("brings new reviews in, keeping the loaded pages and an open confirmation", async () => {
    db = reviews(70);
    await openWithFakeTimers();
    await click("Încarcă mai multe");
    await click("Încarcă mai multe");
    expect(cards()).toHaveLength(60);
    // The oldest loaded review: the first one a refresh could push out.
    await click("Șterge recenzia de la Vizitator 11");

    db = [review(71), ...db];
    await tick();
    expect(screen.getByText("Vizitator 71")).toBeInTheDocument();
    expect(cards()).toHaveLength(61);
    expect(within(cards()[60]).getByText("Sigur?")).toBeInTheDocument();
  });

  it("makes a single request when nothing changed", async () => {
    db = reviews(70);
    await openWithFakeTimers();
    await click("Încarcă mai multe");
    await click("Încarcă mai multe");
    vi.mocked(api.fetchFeedback).mockClear();
    await tick();
    expect(api.fetchFeedback).toHaveBeenCalledTimes(1);
    expect(cards()).toHaveLength(60);
  });

  it("keeps the list when a refresh fails, and clears the error at the next one", async () => {
    await openWithFakeTimers();
    vi.mocked(api.fetchFeedback).mockRejectedValueOnce(new ApiError(0, "offline"));
    await tick();
    expect(screen.getByRole("alert")).toHaveTextContent("Serverul nu răspunde");
    expect(screen.getByText("Ana Pop")).toBeInTheDocument();
    await tick();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("drops a refresh overtaken by a delete", async () => {
    await openWithFakeTimers();
    let answer!: (page: FeedbackPage) => void;
    vi.mocked(api.fetchFeedback).mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const stale = { ...pageOf(20, 0), items: [review(3, { name: "Vechi" }), ...db], count: 3 };
    await tick();
    await click("Șterge recenzia de la Ana Pop");
    await click("Confirmă");
    answer(stale);
    await tick(0);
    expect(screen.queryByText("Ana Pop")).toBeNull();
    expect(screen.queryByText("Vechi")).toBeNull();
  });

  it("pauses while the page is hidden and catches up when it is visible again", async () => {
    await openWithFakeTimers();
    vi.mocked(api.fetchFeedback).mockClear();
    setVisibility("hidden");
    await tick(30_000);
    expect(api.fetchFeedback).not.toHaveBeenCalled();

    setVisibility("visible");
    fireEvent(document, new Event("visibilitychange"));
    await tick(0);
    expect(api.fetchFeedback).toHaveBeenCalledTimes(1);
  });

  it("stops when another tab is opened", async () => {
    await openWithFakeTimers();
    await click("Statistici");
    vi.mocked(api.fetchFeedback).mockClear();
    await tick(30_000);
    expect(api.fetchFeedback).not.toHaveBeenCalled();
  });
});

describe("Admin editor — social networks", () => {
  it("offers TikTok, YouTube, WhatsApp and Viber, each with a valid link as placeholder", async () => {
    const user = userEvent.setup();
    vi.mocked(api.fetchContent).mockResolvedValue({
      ...defaultSiteData,
      socials: [{ id: "so-1", type: "telegram", url: "" }],
    });
    render(<AdminPage />);
    await user.click(await screen.findByRole("button", { name: "Social" }));
    const select = await screen.findByRole("combobox", { name: "Rețea" });

    for (const [type, label, start] of [
      ["tiktok", "TikTok", "https://www.tiktok.com/"],
      ["youtube", "YouTube", "https://www.youtube.com/"],
      ["whatsapp", "WhatsApp", "https://wa.me/37360000000"],
      ["viber", "Viber", "https://"],
    ]) {
      await user.selectOptions(select, label);
      expect(select).toHaveValue(type);
      const input = screen.getByRole("textbox") as HTMLInputElement;
      expect(input.placeholder.startsWith(start)).toBe(true);
    }

    // The Viber app scheme is refused, with the reason next to the field.
    await user.type(screen.getByRole("textbox"), "viber://chat?number=373");
    expect(screen.getByText(/Introdu un link valid/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvează modificările" })).toBeDisabled();
  });
});
