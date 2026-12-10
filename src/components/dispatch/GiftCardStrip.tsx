import { ArrowUpRight, Gift } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";

/** eGift cards, sold through Square: a strip under the calendar. */
export function GiftCardStrip() {
  return (
    <aside aria-labelledby="gift-title" className="mt-8 flex flex-col gap-5 border border-line-strong bg-ink-0 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-center gap-4">
        <Gift aria-hidden size={36} weight="light" className="shrink-0 text-gold-hi" />
        <div>
          <h3 id="gift-title" className="t-display text-[clamp(1.8rem,3vw,2.4rem)] leading-none text-foam">
            Brix eGift cards
          </h3>
          <p className="mt-2 text-text-2">Buy one online and send it to the beer lover in your life.</p>
        </div>
      </div>
      <a
        href={SITE.giftCards}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="cap"
        className="t-mono inline-flex h-12 shrink-0 items-center justify-center gap-2.5 border border-gold px-5 text-[0.72rem] text-gold-hi transition-colors hover:bg-gold hover:text-black"
      >
        Buy a gift card
        <ArrowUpRight aria-hidden size={18} weight="bold" />
        <span className="sr-only">(opens Square in a new tab)</span>
      </a>
    </aside>
  );
}
