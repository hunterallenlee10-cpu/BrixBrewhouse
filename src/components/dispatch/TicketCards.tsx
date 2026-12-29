"use client";

import { ArrowUpRight, Ticket } from "@phosphor-icons/react";
import { EVENTS } from "@/lib/data";
import { upcomingTicketed } from "@/lib/calendar";
import { useBreweryToday } from "./EventsCalendar";

const stubDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  const at = new Date(Date.UTC(y, m - 1, d));
  return {
    weekday: at.toLocaleString("en-US", { timeZone: "UTC", weekday: "short" }),
    month: at.toLocaleString("en-US", { timeZone: "UTC", month: "short" }),
    day: d,
  };
};

/**
 * A ticket for each event in /data/events.json that has a `tickets` link and
 * hasn't happened yet, torn along a perforation: the event on the left, the
 * date and the way to buy on the stub. A sold-out event keeps its card, stamped
 * Sold out, with no way to buy. Nothing shows once the date has passed.
 */
export function TicketCards() {
  const today = useBreweryToday();
  const ticketed = upcomingTicketed(EVENTS.events, today);
  if (!ticketed.length) return null;

  return (
    <ul className="mt-14 grid gap-5">
      {ticketed.map((e) => {
        const when = stubDate(e.date);
        return (
          <li key={`${e.date}-${e.title}`} className="tkt">
            <div className="tkt-main">
              <p className="t-mono flex items-center gap-2 text-[0.7rem] text-gold-hi">
                <Ticket aria-hidden size={16} weight="fill" />
                {e.soldOut ? "Sold out" : "Tickets on sale now"}
              </p>
              <h3 className="t-display mt-3 text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.9] text-foam">{e.title}</h3>
              <p className="t-mono mt-4 text-[0.72rem] text-text-2">
                {when.weekday}, {when.month} {when.day}
                {e.time ? ` · ${e.time}` : ""} · Brix Brewhouse
              </p>
            </div>
            <div className="tkt-stub">
              <p aria-hidden className="tkt-date">
                <span className="t-mono text-[0.72rem] text-gold-hi">{when.weekday}</span>
                <span className="t-stencil block text-[clamp(2.6rem,4.6vw,3.6rem)] leading-none text-foam">
                  {when.month} {when.day}
                </span>
              </p>
              {e.soldOut || !e.tickets ? (
                <p className="tkt-soldOut t-stencil">Sold out</p>
              ) : (
                <>
                  <a
                    href={e.tickets}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="cap"
                    className="t-mono inline-flex h-14 w-full items-center justify-center gap-2.5 bg-gold px-5 text-[0.78rem] font-bold text-black transition-colors hover:bg-gold-hi"
                  >
                    Get tickets
                    <ArrowUpRight aria-hidden size={18} weight="bold" />
                    <span className="sr-only">for {e.title} (opens Square checkout in a new tab)</span>
                  </a>
                  <p className="t-mono text-center text-[0.6rem] text-text-3">Secure checkout by Square</p>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
