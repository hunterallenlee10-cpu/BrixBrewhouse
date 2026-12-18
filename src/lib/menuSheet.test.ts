import { describe, expect, it } from "vitest";
import { menuFromRows, parsePrice, specialsFromRows } from "./menuSheet";
import { parseCsv } from "./tapSheet";

// The Food Menu tab as Google's CSV export gives it, from the header row down.
const MENU_CSV = [
  `"Category","Menu Item","Short Website Description","Price ($)","Available?","Display Order","Website Status"`,
  `"Appetizers","Beer Cheese Pretzel Board","Garlic twisted pretzel, beer cheese, brown mustard.","$20.00","Yes","1","LIVE"`,
  `"Salads","House Salad","","$6.00","Yes","6","LIVE"`,
  `"Appetizers","Nachos and Cheese","","$6.00","Yes","17","LIVE"`,
  `"Appetizers","Pickle on a Stick","","$3.00","Yes","4","LIVE"`,
  `"Other","Plain Hot Dog","","$3.50","Yes","20","LIVE"`,
  `"Salads","Caesar Salad","","$12.00","No","8","HIDDEN"`,
  `"Sandwiches","Smoked BBQ Pork Sandwich","","","Yes","14","LIVE"`,
  `"","","","","No","27",""`,
].join("\r\n");

const SPECIALS_CSV = [
  `"Chef's Table Item","Short Website Description","Price ($)","Website","Square Category","",""`,
  `"Apple Tart with Ice Cream","","$9.00","Hidden","Special","",""`,
  `"Beet Salad","","$12.00","Live","Special","",""`,
  `"Cheese Burger and Side","Lettuce Tomato, Onion, Brix Sauce","$14.00","Live","Special","",""`,
  `"","","","Live","","",""`,
].join("\r\n");

const TAP_CSV = `"Tap #","Beer","On Tap?","Style"\r\n"1","Brix Brown Ale","Yes","American Brown Ale"`;

describe("food menu sheet", () => {
  const menu = menuFromRows(parseCsv(MENU_CSV))!;

  it("groups LIVE dishes by category, in Display Order", () => {
    expect(menu.map((c) => c.name)).toEqual(["Appetizers", "Salads", "Sandwiches", "Other"]);
    expect(menu[0].items.map((i) => i.name)).toEqual(["Beer Cheese Pretzel Board", "Pickle on a Stick", "Nachos and Cheese"]);
    expect(menu[1].items.map((i) => i.name)).toEqual(["House Salad"]); // Caesar is HIDDEN
    expect(menu[0].id).toBe("appetizers");
  });

  it("reads prices and descriptions, and hides a blank price", () => {
    expect(menu[0].items[0]).toMatchObject({ price: 20, detail: "Garlic twisted pretzel, beer cheese, brown mustard." });
    expect(menu[3].items[0].price).toBe(3.5);
    expect(menu[2].items[0].price).toBeNull();
    expect(parsePrice("$1,250.00")).toBe(1250);
    expect(parsePrice("")).toBeNull();
  });

  it("keeps the photo and pairing the site already has for a dish, and its description when the sheet's is blank", () => {
    expect(menu[0].items[0]).toMatchObject({ image: "beer-cheese-pretzel-board", pairsWith: "brown-ale" });
    expect(menu[2].items[0]).toMatchObject({ pairsWith: "Cream Ale", detail: "With Beer Cheese, Side and Pickle" });
    expect(menu[1].items[0].image).toBeUndefined();
  });

  it("falls back to Available? when there is no status column", () => {
    const rows = parseCsv(`"Category","Menu Item","Price ($)","Available?"\r\n"Kids","Mac","$5.00","Yes"\r\n"Kids","Dog","$3.00","No"`);
    expect(menuFromRows(rows)).toEqual([{ id: "kids", name: "Kids", items: [expect.objectContaining({ name: "Mac", price: 5 })] }]);
  });

  it("returns null for a page that isn't the Food Menu", () => {
    expect(menuFromRows(parseCsv(TAP_CSV))).toBeNull();
    expect(menuFromRows(parseCsv(SPECIALS_CSV))).toBeNull();
  });
});

describe("chef's table sheet", () => {
  it("lists the rows set to Live, with price, description and a known photo", () => {
    expect(specialsFromRows(parseCsv(SPECIALS_CSV))).toEqual([
      { name: "Beet Salad", price: 12, detail: undefined, image: "beet-salad" },
      { name: "Cheese Burger and Side", price: 14, detail: "Lettuce Tomato, Onion, Brix Sauce", image: undefined },
    ]);
  });

  it("is empty when nothing is Live, and null for a page that isn't the Chef's Table", () => {
    expect(specialsFromRows(parseCsv(SPECIALS_CSV.replaceAll(`"Live"`, `"Hidden"`)))).toEqual([]);
    expect(specialsFromRows(parseCsv(TAP_CSV))).toBeNull();
    expect(specialsFromRows(parseCsv(MENU_CSV))).toBeNull();
  });
});
