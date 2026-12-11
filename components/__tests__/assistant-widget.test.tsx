/**
 * The floating "Asistent TBS" chat (components/redesign/AssistantWidget.tsx):
 *
 *   1. a typed question goes to POST /api/assistant with the locale + the chat history,
 *      and the reply shows up as an assistant bubble;
 *   2. a suggestion chip sends itself; the chips leave after the first message;
 *   3. Enter sends, Shift+Enter does not;
 *   4. a 429 shows the localized "too many messages" line; other failures point at the e-mail;
 *   5. a reply is plain text — markup in it is never turned into elements;
 *   6. Escape closes it; no prototype "demo" note; a real mailto in the footer.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  askAssistant: vi.fn(),
}));

import { ApiError, askAssistant } from "@/lib/api";
import { AssistantWidget } from "@/components/redesign/AssistantWidget";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import type { Locale } from "@/lib/i18n/locales";
import { __resetScrollLock } from "@/lib/redesign/scrollLock";

const ask = vi.mocked(askAssistant);

// jsdom does not implement scrolling; the scroll-lock unlock restores the position with it.
window.scrollTo = (() => {}) as typeof window.scrollTo;

function setup(locale: Locale = "ro") {
  render(
    <LanguageProvider initialLocale={locale}>
      <AssistantWidget />
    </LanguageProvider>,
  );
  const fab = screen.getByRole("button", { name: /Asistent TBS|TBS Assistant|ассистента TBS/ });
  fireEvent.click(fab);
  return { fab, input: screen.getByRole("textbox") as HTMLTextAreaElement };
}

/** The chat log itself (a polite live region repeats the latest reply for screen readers). */
const log = () => within(document.querySelector<HTMLElement>(".assistant__body")!);

function type(input: HTMLTextAreaElement, text: string) {
  fireEvent.change(input, { target: { value: text } });
}

beforeEach(() => {
  ask.mockReset();
  __resetScrollLock();
  document.documentElement.className = "";
});

describe("AssistantWidget chat", () => {
  it("sends the question with locale + history and renders the reply", async () => {
    ask.mockResolvedValueOnce({ reply: "Un site pornește de la 150€.", source: "ai" });
    const { input } = setup();
    type(input, "  Cât costă un site?  ");
    fireEvent.click(screen.getByRole("button", { name: "Trimite" }));

    expect(log().getByText("Cât costă un site?")).toBeInTheDocument();
    expect(await log().findByText("Un site pornește de la 150€.")).toBeInTheDocument();
    expect(ask).toHaveBeenCalledWith("ro", [{ role: "user", content: "Cât costă un site?" }]);
    expect(input.value).toBe("");

    // the second question carries the whole conversation so far
    ask.mockResolvedValueOnce({ reply: "Cam 2 săptămâni.", source: "faq" });
    type(input, "Și termenul?");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(await log().findByText("Cam 2 săptămâni.")).toBeInTheDocument();
    expect(ask).toHaveBeenLastCalledWith("ro", [
      { role: "user", content: "Cât costă un site?" },
      { role: "assistant", content: "Un site pornește de la 150€." },
      { role: "user", content: "Și termenul?" },
    ]);
  });

  it("uses the current locale", async () => {
    ask.mockResolvedValueOnce({ reply: "From 150€.", source: "ai" });
    const { input } = setup("en");
    type(input, "Price?");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(await log().findByText("From 150€.")).toBeInTheDocument();
    expect(ask).toHaveBeenCalledWith("en", [{ role: "user", content: "Price?" }]);
  });

  it("a suggestion chip sends itself, then the chips go away", async () => {
    ask.mockResolvedValueOnce({ reply: "Prima versiune a produsului.", source: "faq" });
    const { fab } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Ce înseamnă un MVP?" }));
    expect(ask).toHaveBeenCalledWith("ro", [{ role: "user", content: "Ce înseamnă un MVP?" }]);
    expect(await log().findByText("Prima versiune a produsului.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cât costă un site sau o aplicație?" })).toBeNull();
    // the chip vanishing from the DOM must not count as a click outside the panel
    expect(fab).toHaveAttribute("aria-expanded", "true");
  });

  it("Enter sends, Shift+Enter does not; empty input never sends", () => {
    ask.mockReturnValue(new Promise(() => {}));
    const { input } = setup();
    const sendBtn = screen.getByRole("button", { name: "Trimite" });
    expect(sendBtn).toBeDisabled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(ask).not.toHaveBeenCalled();

    type(input, "Rândul unu");
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect(ask).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "Enter" });
    expect(ask).toHaveBeenCalledTimes(1);
    // while waiting: typing dots, and the send button stays disabled
    expect(screen.getByText("Asistentul scrie…")).toBeInTheDocument();
    type(input, "Încă una");
    expect(sendBtn).toBeDisabled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("shows the localized rate-limit message on 429", async () => {
    ask.mockRejectedValueOnce(new ApiError(429, "Too Many Requests"));
    const { input } = setup();
    type(input, "Salut");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(await log().findByText("Prea multe mesaje, încearcă peste un minut.")).toBeInTheDocument();
    // and it is announced politely
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("Prea multe mesaje");
  });

  it("on a network error points at the office e-mail", async () => {
    ask.mockRejectedValueOnce(new ApiError(0, "Nu s-a putut contacta serverul."));
    const { input } = setup();
    type(input, "Salut");
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(document.querySelector(".assistant__msg--error")).not.toBeNull());
    const err = document.querySelector(".assistant__msg--error")!;
    expect(err.textContent).toMatch(/Nu am putut răspunde/);
    expect(err.querySelector("a")).toHaveAttribute("href", "mailto:office@tbs.md");
  });

  it("renders HTML in a reply as text, never as elements", async () => {
    const evil = '<img src=x onerror="alert(1)"><b>bold</b>\nRândul doi';
    ask.mockResolvedValueOnce({ reply: evil, source: "ai" });
    const { input } = setup();
    type(input, "Test");
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(ask).toHaveBeenCalled());
    const bubble = await waitFor(() => {
      const el = [...document.querySelectorAll(".assistant__msg")].find((n) => n.textContent?.includes("<img"));
      expect(el).toBeTruthy();
      return el!;
    });
    expect(bubble.textContent).toBe(evil);
    expect(bubble.querySelector("img, b, script")).toBeNull();
    expect(document.querySelector(".assistant img")).toBeNull();
  });

  it("links only real http(s) URLs and e-mails in a reply", async () => {
    ask.mockResolvedValueOnce({ reply: "Vezi https://tbs.md/servicii. Sau javascript:alert(1) ori office@tbs.md.", source: "ai" });
    const { input } = setup();
    type(input, "Link?");
    fireEvent.keyDown(input, { key: "Enter" });
    const link = await screen.findByRole("link", { name: "https://tbs.md/servicii" });
    expect(link).toHaveAttribute("href", "https://tbs.md/servicii");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const links = [...document.querySelectorAll(".assistant__body a")].map((a) => a.getAttribute("href"));
    expect(links).toEqual(["https://tbs.md/servicii", "mailto:office@tbs.md"]);
  });

  it("closes on Escape, has a real mailto and no prototype/demo note", () => {
    const { fab } = setup();
    expect(fab).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByText(/Prototip|demo/i)).toBeNull();
    expect(screen.getByRole("link", { name: "office@tbs.md" })).toHaveAttribute("href", "mailto:office@tbs.md");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(fab).toHaveAttribute("aria-expanded", "false");
  });
});
