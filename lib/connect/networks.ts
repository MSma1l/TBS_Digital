import type { LocalizedText } from "@/lib/i18n/content";
import type { SocialNetwork } from "@/lib/content";
import type { SocialItem } from "@/lib/siteContent";
import { isLink } from "@/lib/validation";

type ConnectNetwork = { type: SocialNetwork; name: string; badge: string; text: LocalizedText };

/** The networks /contacts can show, in the mockup's order, with their two-letter badge. */
export const CONNECT_NETWORKS: readonly ConnectNetwork[] = [
  { type: "instagram", name: "Instagram", badge: "IG", text: { ro: "Urmărește-ne", ru: "Подписывайтесь", en: "Follow us" } },
  { type: "facebook", name: "Facebook", badge: "FB", text: { ro: "Vezi pagina noastră", ru: "Наша страница", en: "See our page" } },
  { type: "tiktok", name: "TikTok", badge: "TT", text: { ro: "Urmărește clipurile", ru: "Смотрите наши видео", en: "Watch our clips" } },
  { type: "youtube", name: "YouTube", badge: "YT", text: { ro: "Abonează-te la canal", ru: "Подпишитесь на канал", en: "Subscribe to the channel" } },
  { type: "telegram", name: "Telegram", badge: "TG", text: { ro: "Scrie-ne pe chat", ru: "Напишите в чат", en: "Chat with us" } },
  { type: "whatsapp", name: "WhatsApp", badge: "WA", text: { ro: "Scrie-ne un mesaj", ru: "Напишите нам", en: "Send us a message" } },
  { type: "viber", name: "Viber", badge: "VB", text: { ro: "Scrie-ne direct", ru: "Напишите напрямую", en: "Write to us directly" } },
  { type: "linkedin", name: "LinkedIn", badge: "LI", text: { ro: "Conectează-te cu noi", ru: "Профиль компании", en: "Connect with us" } },
];

export type ConnectSocial = ConnectNetwork & { id: string; url: string };

/** A complete http(s) address, and one we are willing to put in an href. */
const isWebUrl = (url: string) => /^https?:\/\/[^/]/i.test(url) && isLink(url);

/**
 * The admin's social links that may be shown, in the mockup's order. Owner's rule: a network
 * without a real http(s) address is left out entirely, never shown empty or disabled.
 */
export function connectSocials(socials: readonly SocialItem[]): ConnectSocial[] {
  return CONNECT_NETWORKS.flatMap((network) =>
    socials
      .filter((s) => s.type === network.type && isWebUrl((s.url ?? "").trim()))
      .map((s) => ({ ...network, id: s.id, url: s.url.trim() })),
  );
}
