import type { Metadata } from "next";
import { ContactsView } from "@/components/connect/ContactsView";
import { connectMetadata } from "@/lib/connect/metadata";

export function generateMetadata(): Promise<Metadata> {
  return connectMetadata(
    "/contacts",
    { ro: "Contacte — TBS Digital", ru: "Контакты — TBS Digital", en: "Contacts — TBS Digital" },
    {
      ro: "Scrie-ne un email sau găsește-ne pe rețelele sociale: contactele TBS Digital într-un singur loc.",
      ru: "Напишите нам письмо или найдите нас в социальных сетях: все контакты TBS Digital в одном месте.",
      en: "Send us an email or find us on social networks: every TBS Digital contact in one place.",
    },
  );
}

/** /contacts — the admin's e-mail and the social networks that have a link. */
export default function ContactsPage() {
  return (
    <main id="main" tabIndex={-1}>
      <ContactsView />
    </main>
  );
}
