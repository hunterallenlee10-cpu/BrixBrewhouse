import { BayLabel } from "@/components/ui/primitives";
import { MENU } from "@/lib/data";
import { getLiveMenu, getLiveSpecials } from "@/lib/menuSheet";
import { Chalkboard } from "./Chalkboard";
import { Menu } from "./Menu";
import { PhotoStrip } from "./PhotoStrip";

/**
 * BAY 04. John's Chef Table: the chef, the chalkboard, the real menu.
 * The menu and the day's specials come from the owners' sheet (cached for about a minute), else from /data.
 */
export async function Kitchen() {
  const { chef } = MENU;
  const [{ categories }, specials] = await Promise.all([getLiveMenu(), getLiveSpecials()]);
  return (
    <section id="kitchen" aria-labelledby="kitchen-title" className={`section kit-kitchen`}>
      <div className="wrap">
        <div className="kit-intro">
          <div className="kit-introText">
            <BayLabel n="05">The kitchen</BayLabel>
            <h2 id="kitchen-title" className="t-display mt-6 text-[clamp(3.6rem,10vw,8.5rem)] leading-[0.84] text-foam">
              John&rsquo;s
              <br />
              Chef Table
            </h2>
            <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-text-2">
              Chef {chef.name} has spent {chef.years} years in kitchens, and he&rsquo;s best known for {chef.knownFor}. The meats are smoked in
              house, many ingredients are locally sourced, and the specials go up on the chalkboard every day.
            </p>
            <p className="mt-4 max-w-[52ch] leading-relaxed text-text-2">
              House favorites: a creamy chicken buffalo soup, house-smoked pulled pork, a coffee and black pepper crusted brisket and the
              Brix Cheeseburger. Ask what&rsquo;s cooking today.
            </p>

            <dl className="kit-facts">
              <div>
                <dt className="t-mono">Kitchen hours</dt>
                <dd>{MENU.kitchenHours}</dd>
              </div>
              <div>
                <dt className="t-mono">Tuesdays</dt>
                <dd>Taco Tuesday.</dd>
              </div>
            </dl>
          </div>

          <div className="kit-introBoard">
            <Chalkboard specials={specials} />
          </div>
        </div>

        <aside className="kit-favorite" aria-label="Fan favorite pairing">
          <p className="t-mono text-[0.68rem] text-gold">Fan favorite pairing</p>
          <p className="t-serif mt-2 text-[clamp(1.7rem,3.6vw,2.6rem)] text-foam">
            {MENU.fanFavorite.beer} + {MENU.fanFavorite.dish}
          </p>
          <p className="mt-2 text-sm text-text-2">A crowd favorite in the press. Ask if it&rsquo;s on today.</p>
        </aside>

        <PhotoStrip items={[...categories.flatMap((c) => c.items), ...specials]} />

        <Menu categories={categories} />
      </div>
    </section>
  );
}
