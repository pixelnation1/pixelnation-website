"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { games, types, fold, money, type Item } from "@/lib/commerce/catalog";
const url = (x: Item) => "/tcg/product/" + x.slug;
function Art({ x }: { x: Item }) {
  return (
    <div aria-hidden className={"art " + x.game}>
      {x.image ? (
        <Image
          fill
          sizes="(max-width:700px) 48vw, 360px"
          src={x.image}
          alt=""
          className="object-cover"
        />
      ) : (
        <div className="foil">
          <span>PN ✦ TCG</span>
          <b>
            {
              (
                {
                  magic: "✦",
                  pokemon: "ϟ",
                  lorcana: "✧",
                  "one-piece": "⚓",
                  riftbound: "◆",
                } as Record<string, string>
              )[x.game]
            }
          </b>
          <span>{games[x.game]}</span>
        </div>
      )}
    </div>
  );
}
function Banner({ slides }: { slides: Item[] }) {
  const [i, set] = useState(0),
    [pause, stop] = useState(false);
  useEffect(() => {
    if (
      pause ||
      slides.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(() => set((v) => (v + 1) % slides.length), 7500);
    return () => clearInterval(id);
  }, [slides.length, pause]);
  const x = slides[i % slides.length];
  if (!x) return null;
  return (
    <section className={"promo " + x.game} onKeyDown={() => stop(true)}>
      <div>
        <small>Featured • {games[x.game]}</small>
        <h2>{x.title}</h2>
        <p>{x.description}</p>
        <Link className="cta" href={"/tcg/" + x.game}>
          Explore {games[x.game]} →
        </Link>
      </div>
      <Art x={x} />
      {slides.length > 1 && (
        <div className="switch">
          {slides.map((s, n) => (
            <button
              key={s.slug}
              aria-label={s.title}
              aria-pressed={n === i}
              onClick={() => {
                set(n);
                stop(true);
              }}
            >
              {n === i ? "●" : "○"}
            </button>
          ))}
          <button onClick={() => stop(!pause)}>
            {pause ? "Play" : "Pause"}
          </button>
        </div>
      )}
    </section>
  );
}
export default function Shop({
  items,
  group = "",
  item,
}: {
  items: Item[];
  group?: string;
  item?: Item;
}) {
  const [q, search] = useState(""),
    [game, G] = useState(games[group] ? group : ""),
    [kind, K] = useState(types[group] ? group : ""),
    [sort, S] = useState("Featured");
  const list = items.filter(
    (x) =>
      x.kind !== "banner" &&
      (!game || x.game === game) &&
      (!kind || x.kind === kind) &&
      fold(q.trim())
        .split(/\s+/)
        .every((w) =>
          fold(
            [x.title, x.description, games[x.game], types[x.kind]].join(" "),
          ).includes(w),
        ),
  );
  if (sort === "Name") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "Price")
    list.sort((a, b) => (a.cents ?? Infinity) - (b.cents ?? Infinity));
  const mail =
    "mailto:support@pixelnation.co?subject=" +
    encodeURIComponent(
      "PixelNationTCG • " + (item?.title || q || "Product request"),
    ) +
    "&body=" +
    encodeURIComponent(
      "Please confirm availability, price and pickup timing in Emporia.\nQuantity: 1\nSet, printing or other details: ",
    );
  return (
    <div className="tcg">
      <nav aria-label="Trading cards">
        <Link href="/tcg" className="brand">
          PixelNation<strong>TCG</strong>
        </Link>
        <details>
          <summary>Browse games ▾</summary>
          <div className="mega">
            {Object.entries(games).map(([k, v]) => (
              <div key={k}>
                <Link href={"/tcg/" + k}>{v} →</Link>
                <small>
                  {
                    items.filter((x) => x.game === k && x.kind !== "banner")
                      .length
                  }{" "}
                  listings
                </small>
              </div>
            ))}
            <Link href="/collector-hub">Collector Hub ↗</Link>
            <Link href="/arcade">Card Arcade ↗</Link>
          </div>
        </details>
        {Object.entries(types).map(([k, v]) => (
          <Link key={k} href={"/tcg/" + k}>
            {v}
          </Link>
        ))}
      </nav>
      {item ? (
        <>
          <Link href={"/tcg/" + item.game}>← {games[item.game]}</Link>
          <section className="detail">
            <Art x={item} />
            <div>
              <small>
                {games[item.game]} / {types[item.kind]}
              </small>
              <h1>{item.title}</h1>
              <h3>{money(item.cents)}</h3>
              <p>{item.description}</p>
              <p>
                We’ll confirm availability, price and timing before invoicing.
                Requests do not reserve stock.
              </p>
              <a className="cta" href={mail}>
                Email a request →
              </a>{" "}
              <a href="tel:+16207797158">Call (620) 779-7158</a>
              {item.image && (
                <p>
                  <Link href={"/3d-printing/shop/" + item.slug}>
                    Customize in Print Lab →
                  </Link>
                </p>
              )}
            </div>
          </section>
        </>
      ) : (
        <>
          {!group && (
            <Banner slides={items.filter((x) => x.kind === "banner")} />
          )}
          <div className="games">
            {Object.entries(games).map(([k, v]) => (
              <Link key={k} className={k} href={"/tcg/" + k}>
                {v}
              </Link>
            ))}
          </div>
          <h1>{games[game] || types[kind] || "Trading cards & gear"}</h1>
          <p>
            Request for pickup in Emporia. We confirm price and availability
            before invoicing.
          </p>
          <div className="filters">
            <input
              type="search"
              aria-label="Search catalog"
              placeholder="Search cards, sets and gear"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Game"
              value={game}
              onChange={(e) => G(e.target.value)}
            >
              <option value="">All games</option>
              {Object.entries(games).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              aria-label="Product type"
              value={kind}
              onChange={(e) => K(e.target.value)}
            >
              <option value="">All types</option>
              {Object.entries(types).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => S(e.target.value)}
            >
              <option>Featured</option>
              <option value="Name">Name A–Z</option>
              <option value="Price">Price ↑</option>
            </select>
          </div>
          <div role="status">
            {list.length} results ·{" "}
            <button
              onClick={() => {
                search("");
                G("");
                K("");
                S("Featured");
              }}
            >
              Clear filters
            </button>
          </div>
          <div className="shelf">
            {list.map((x) => (
              <Link className="tile" href={url(x)} key={x.slug}>
                <Art x={x} />
                <div>
                  <small>
                    {types[x.kind]} · {games[x.game]}
                  </small>
                  <h3>{x.title}</h3>
                  <span>{money(x.cents)} →</span>
                </div>
              </Link>
            ))}
          </div>
          <a href={mail}>Can’t find it? Request a product →</a>
        </>
      )}
      <footer>
        Pickup · 22 E. 5th Ave, Emporia, KS{" "}
        <Link href="/collector-hub">Collector Hub →</Link>
        <Link href="/arcade">Card Arcade →</Link>
      </footer>
    </div>
  );
}
