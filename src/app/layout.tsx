import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Big_Shoulders_Stencil, Caveat, Fraunces, JetBrains_Mono, Manrope } from "next/font/google";
import { SITE } from "@/lib/site";
import { HOURS } from "@/lib/hours";
import { FAQ, MENU, type MenuCategory } from "@/lib/data";
import { getLiveMenu } from "@/lib/menuSheet";
import { FOOD_PHOTOS, photoSrc } from "@/components/kitchen/foodPhotos";
import "./globals.css";

const bigShoulders = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-big-shoulders", display: "swap", adjustFontFallback: false });
const stencil = Big_Shoulders_Stencil({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-stencil", display: "swap", adjustFontFallback: false, preload: false });
const fraunces = Fraunces({ subsets: ["latin"], style: ["italic"], axes: ["SOFT", "WONK", "opsz"], variable: "--font-fraunces", display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-jetbrains", display: "swap", preload: false });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-caveat", display: "swap", preload: false });

const TITLE = "Brix Brewhouse | Craft Brewery in a Historic Firehouse | Brodheadsville, PA";
const DESCRIPTION =
  "A locally owned craft brewery inside the restored West End Firehouse on Route 715. 16 taps, flights of four, John's Chef Table kitchen and Eli's Lounge. Come pour one with us.";

// Link previews must resolve the OG image on whatever host serves this build:
// the concept deployment (Vercel sets VERCEL_URL), or brixbrewhouse.com once it goes live.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const BASE = host ? `https://${host}` : SITE.url;

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: TITLE,
  description: DESCRIPTION,
  // Concept preview: keep out of search until the owners sign off.
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE.name,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Brix Brewhouse: the firehouse is pouring again" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#111214",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Structured data for search engines. `categories` is the menu as shown on the page (the owners' sheet, else /data/menu.json). */
const jsonLd = (categories: MenuCategory[]) => [
  {
    "@context": "https://schema.org",
    "@type": "Brewery",
    name: SITE.name,
    description: DESCRIPTION,
    url: SITE.url,
    telephone: "+1-570-213-9298",
    email: SITE.email,
    image: `${SITE.url}/og-image.png`,
    logo: `${SITE.url}/brand/brix-logo.png`,
    servesCuisine: "American",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.street,
      addressLocality: SITE.city,
      addressRegion: SITE.region,
      postalCode: SITE.zip,
      addressCountry: "US",
    },
    geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    openingHoursSpecification: HOURS.days.map((d) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${dayNames[d.day]}`,
      opens: d.open,
      closes: d.close,
    })),
    // all-day closures: opens and closes both at midnight means closed that date
    specialOpeningHoursSpecification: (HOURS.closures ?? []).map((c) => ({
      "@type": "OpeningHoursSpecification",
      name: c.label,
      validFrom: c.date,
      validThrough: c.date,
      opens: "00:00",
      closes: "00:00",
    })).concat(
      // early closes: the usual opening time, the early close
      (HOURS.earlyCloses ?? []).map((c) => ({
        "@type": "OpeningHoursSpecification",
        name: c.label,
        validFrom: c.date,
        validThrough: c.date,
        opens: HOURS.days.find((d) => d.day === new Date(`${c.date}T12:00:00Z`).getUTCDay())!.open,
        closes: c.close,
      })),
    ),
    sameAs: [SITE.instagram, SITE.facebook],
    hasMenu: `${SITE.url}/#kitchen`,
  },
  {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: MENU.kitchenName,
    url: `${SITE.url}/#menu`,
    image: `${SITE.url}${photoSrc("guys-burger", 1000, "webp")}`,
    hasMenuSection: categories.map((c) => ({
      "@type": "MenuSection",
      name: c.name,
      hasMenuItem: c.items.map((i) => ({
        "@type": "MenuItem",
        name: i.name,
        ...(i.detail ? { description: i.detail } : {}),
        ...(i.image && FOOD_PHOTOS[i.image] ? { image: `${SITE.url}${photoSrc(i.image, FOOD_PHOTOS[i.image].widths.at(-1)!, "webp")}` } : {}),
        // no price until the owners confirm one
        ...(i.price != null ? { offers: { "@type": "Offer", price: i.price.toFixed(2), priceCurrency: "USD" } } : {}),
      })),
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
];

const fontsReadyScript = `(function(){var d=document.documentElement,done=function(){d.classList.add('fonts-ready')};try{var f=getComputedStyle(d).getPropertyValue('--font-big-shoulders');if(!document.fonts||!f){done();return}document.fonts.load('800 100px '+f).then(done,done);setTimeout(done,2500)}catch(e){done()}})()`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { categories } = await getLiveMenu();
  return (
    <html
      lang="en"
      className={`${bigShoulders.variable} ${stencil.variable} ${fraunces.variable} ${manrope.variable} ${jetbrains.variable} ${caveat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" as="image" href="/img/video-poster.webp" fetchPriority="high" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(categories)) }} />
      </head>
      <body>
        {children}
        {/* reveal display type only once Big Shoulders is in: no fallback-to-webfont layout shift */}
        <script dangerouslySetInnerHTML={{ __html: fontsReadyScript }} />
      </body>
    </html>
  );
}
