// The food menu and the day's specials, read from the same Google Sheet as the tap list.
// "Food Menu" tab: rows whose Website Status is LIVE (or Available? is Yes), grouped by Category, in Display Order.
// "Chef's Table" tab: rows whose Website column is Live go on the chalkboard.
// If the sheet isn't set up or a tab can't be read, the site shows /data/menu.json and /data/specials.json.
import { cacheLife } from "next/cache";
import { MENU, type MenuCategory, type MenuItem } from "./data";
import { SheetError, fetchSheetRows, norm, sheetCsvUrl, slug } from "./tapSheet";

/** "$20.00", "20", "3.5" → a number. Blank or unreadable → null (the price is hidden). */
export function parsePrice(v: string | undefined): number | null {
  if (!v) return null;
  const n = parseFloat(v.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

type Head = { rows: string[][]; col: (...names: string[]) => number };
const cell = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");

/** Finds the header row by one of its cells, so title rows above it and column reordering don't matter. */
function headed(rows: string[][], key: string): Head | null {
  const h = rows.findIndex((r) => r.some((c) => norm(c) === key));
  if (h === -1) return null;
  const head = rows[h].map(norm);
  return { rows: rows.slice(h + 1), col: (...names) => head.findIndex((c) => names.some((n) => c === n || c.startsWith(n))) };
}

/** What the site already knows about a dish by name (its photo, its beer pairing), kept when the sheet lists it. */
const known = (library: MenuCategory[]) => new Map(library.flatMap((c) => c.items).map((i) => [norm(i.name), i] as const));

/**
 * Turn the Food Menu tab into menu categories. Categories appear in the order of their first dish;
 * dishes within one follow Display Order. A dish whose name matches one in /data/menu.json keeps that
 * file's photo and pairing. Returns null for a page that isn't the Food Menu.
 */
export function menuFromRows(rows: string[][], library: MenuCategory[] = MENU.categories): MenuCategory[] | null {
  const t = headed(rows, "menu item");
  if (!t) return null;
  const at = {
    cat: t.col("category"),
    name: t.col("menu item"),
    desc: t.col("short website description", "description"),
    price: t.col("price"),
    avail: t.col("available"),
    order: t.col("display order", "order"),
    status: t.col("website status", "status"),
  };
  const lib = known(library);
  const live = t.rows
    .map((r, i) => ({ r, i, order: parseFloat(cell(r, at.order)) }))
    .filter(({ r }) => {
      if (!cell(r, at.name)) return false;
      const status = norm(cell(r, at.status));
      if (status) return status === "live";
      return norm(cell(r, at.avail)) === "yes";
    })
    // Display Order first; rows without one keep their place in the sheet, after the numbered ones
    .sort((a, b) => (Number.isFinite(a.order) ? a.order : Infinity) - (Number.isFinite(b.order) ? b.order : Infinity) || a.i - b.i);

  const cats = new Map<string, MenuCategory>();
  for (const { r } of live) {
    const name = cell(r, at.name);
    const catName = cell(r, at.cat) || "More";
    const k = lib.get(norm(name));
    let cat = cats.get(norm(catName));
    if (!cat) cats.set(norm(catName), (cat = { id: slug(catName) || "more", name: catName, items: [] }));
    if (cat.items.some((i) => norm(i.name) === norm(name))) continue; // the same dish entered twice
    cat.items.push({
      name,
      price: parsePrice(cell(r, at.price)),
      detail: cell(r, at.desc) || k?.detail,
      pairsWith: k?.pairsWith,
      image: k?.image,
      featured: k?.featured,
      addon: k?.addon,
    });
  }
  return [...cats.values()];
}

/**
 * Turn the Chef's Table tab into today's specials: every row whose Website column says Live, in sheet order.
 * Returns null for a page that isn't the Chef's Table; an empty list means nothing is set to Live today.
 */
export function specialsFromRows(rows: string[][], library: MenuCategory[] = MENU.categories): MenuItem[] | null {
  const t = headed(rows, "chef s table item");
  if (!t) return null;
  const at = { name: t.col("chef s table item"), desc: t.col("short website description", "description"), price: t.col("price"), web: t.col("website") };
  const lib = known(library);
  const seen = new Set<string>();
  return t.rows
    .filter((r) => cell(r, at.name) && norm(cell(r, at.web)) === "live")
    .filter((r) => !seen.has(norm(cell(r, at.name))) && seen.add(norm(cell(r, at.name))))
    .map((r) => {
      const name = cell(r, at.name);
      return { name, price: parsePrice(cell(r, at.price)), detail: cell(r, at.desc) || undefined, image: lib.get(norm(name))?.image };
    });
}

/**
 * The link for one tab. Only a normal sheet link or id can reach other tabs;
 * a "Publish to web" CSV link is a single tab (the tap list), so there is nothing to read here.
 */
function tabUrl(tab: string): string | null {
  const url = sheetCsvUrl(process.env.TAP_SHEET_ID, tab);
  return url?.includes("/gviz/") ? url : null;
}

// Both reads are cached like the tap list: re-read about once a minute, and if a re-read fails
// the cache keeps the last good copy for up to a week while it keeps retrying.
async function readMenu(url: string): Promise<MenuCategory[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 60 * 60 * 24 * 7 });
  // Google answers with the first tab when the tab name isn't found, so a null here means "wrong tab"
  const menu = menuFromRows(await fetchSheetRows(url));
  if (!menu) throw new SheetError("no Food Menu tab with a Menu Item column");
  if (!menu.length) throw new SheetError("Food Menu has no dishes set to LIVE");
  return menu;
}

async function readSpecials(url: string): Promise<MenuItem[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 60 * 60 * 24 * 7 });
  const specials = specialsFromRows(await fetchSheetRows(url));
  if (!specials) throw new SheetError("no Chef's Table tab with a Chef's Table Item column");
  return specials; // none set to Live is a real answer: the board goes back to "ask what's on today"
}

/** The menu to show: the sheet's Food Menu tab, else /data/menu.json. */
export async function getLiveMenu(): Promise<{ categories: MenuCategory[]; source: "sheet" | "file" }> {
  const url = tabUrl(process.env.MENU_SHEET_TAB || "Food Menu");
  if (url) {
    try {
      return { categories: await readMenu(url), source: "sheet" };
    } catch (err) {
      console.error("[menu] sheet unreadable, showing data/menu.json:", err instanceof Error ? err.message : err);
    }
  }
  return { categories: MENU.categories, source: "file" };
}

/** Today's specials from the sheet's Chef's Table tab. Empty when none are Live or the tab can't be read. */
export async function getLiveSpecials(): Promise<MenuItem[]> {
  const url = tabUrl(process.env.SPECIALS_SHEET_TAB || "Chef's Table");
  if (!url) return [];
  try {
    return await readSpecials(url);
  } catch (err) {
    console.error("[specials] sheet unreadable, showing data/specials.json:", err instanceof Error ? err.message : err);
    return [];
  }
}
