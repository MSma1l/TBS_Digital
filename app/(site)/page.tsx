import { Approach } from "@/components/redesign/home/Approach";
import { Calculator } from "@/components/redesign/home/Calculator";
import { ChipArt } from "@/components/redesign/home/ChipArt";
import { Hero } from "@/components/redesign/home/Hero";
import { Marquee } from "@/components/redesign/home/Marquee";
import { MvpBand } from "@/components/redesign/home/MvpBand";
import { Partners } from "@/components/redesign/home/Partners";
import { Problems } from "@/components/redesign/home/Problems";
import { Process } from "@/components/redesign/home/Process";
import { SeoText } from "@/components/redesign/home/SeoText";
import { ServicesShelf } from "@/components/redesign/home/ServicesShelf";
import { Team } from "@/components/redesign/home/Team";
import { Works } from "@/components/redesign/home/Works";

/*
 * Home, in the redesign (the approved static prototype: hero with the isometric chip → marquee
 * → problems → services shelf → MVP band → works helix → approach bento → team → process → SEO
 * text → quote calculator → partners). The header, footer and assistant come from the layout.
 *
 * The sections are client components only because they read the visitor's language and the
 * admin's content (`useSiteContent`) — both switch on the client without a reload — and they
 * are still server-rendered. The chip drawing is the exception: a server component handed to the
 * hero as a prop, so its large SVG ships in the HTML and never in the JS bundle.
 *
 * Metadata, canonical/hreflang and the JSON-LD stay in the root layout, as before. The previous
 * home (components/scene/**, components/sections/**) is no longer mounted here but is kept.
 */
export default function Home() {
  return (
    <main id="main">
      <div className="home">
        <Hero chipArt={<ChipArt />} />
        <Marquee />
        <Problems />
        <ServicesShelf />
        <MvpBand />
        <Works />
        <Approach />
        <Team />
        <Process />
        <SeoText />
        <Calculator />
        <Partners />
      </div>
    </main>
  );
}
