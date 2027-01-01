"use client";
import Basket, { useBasket } from "./Basket";
import { galleries, photoUrl } from "./photos";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { games, types, fold, money, type Item } from "@/lib/commerce/catalog";
const best = (x: Item) =>
  Object.values(x.offers ?? {}).sort(
    (a, b) => Number(b.units > 0) - Number(a.units > 0) || a.cents - b.cents,
  )[0];
const url = (x: Item) => "/tcg/product/" + x.slug;
function Art({ x, variant = 0 }: { x: Item; variant?: number }) {
  const photo = galleries[x.slug]?.[variant];
  const src = x.image || (photo && photoUrl(photo.id));
  return (
    <div
      className={"art " + x.game + (x.image ? " original" : " productPhoto")}
    >
      {src ? (
        <Image
          fill
          sizes="(max-width:820px) 48vw, 400px"
          src={src}
          alt={photo?.label || x.title}
          loading={x.kind === "banner" ? "eager" : "lazy"}
        />
      ) : (
        <strong>{games[x.game]}</strong>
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
  basketPage = false,
  group = "",
  item,
}: {
  items: Item[];
  basketPage?: boolean;
  group?: string;
  item?: Item;
}) {
  const cart = useBasket(items);
  const [variant, choose] = useState(0);
  const offer = item?.offers?.[variant];
  const [available, filterStock] = useState(false);
  const [notice, notify] = useState("");
  const options = item ? galleries[item.slug] : undefined;
  function add(x: Item, n = 0) {
    if (cart.add(x, n))
      notify(
        (galleries[x.slug]?.length > 1 ? galleries[x.slug][n].label : x.title) +
          " added · " +
          (cart.count + 1) +
          " in cart",
      );
  }
  const [q, search] = useState(""),
    [game, G] = useState(games[group] ? group : ""),
    [kind, K] = useState(types[group] ? group : ""),
    [sort, S] = useState("Featured");
  const list = items.filter(
    (x) =>
      x.kind !== "banner" &&
      (!available || best(x)?.units > 0) &&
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
  if (sort === "Featured")
    list.sort(
      (a, b) => Number(best(b)?.units > 0) - Number(best(a)?.units > 0),
    );
  if (sort === "Name") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "Price")
    list.sort(
      (a, b) =>
        (best(a)?.cents ?? a.cents ?? Infinity) -
        (best(b)?.cents ?? b.cents ?? Infinity),
    );
  const mail =
    "mailto:support@pixelnation.co?subject=" +
    encodeURIComponent(
      "PixelNationTCG • " +
        ((item
          ? item.title +
            (options && options.length > 1
              ? " - " + options[variant].label
              : "")
          : "") ||
          q ||
          "Product request"),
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
          <summary>Browse games</summary>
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
            <Link href="/gaming">Gaming &amp; events →</Link>
            <Link href="/collector-hub">Collector Hub ↗</Link>
            <Link href="/arcade">Card Arcade ↗</Link>
          </div>
        </details>
        {Object.entries(types).map(([k, v]) => (
          <Link key={k} href={"/tcg/" + k}>
            {v}
          </Link>
        ))}
        <Link className="basketLink" href="/tcg/cart">
          Cart ({cart.count})
        </Link>
      </nav>
      {cart.error && <p role="alert">{cart.error}</p>}
      {notice && !cart.error && (
        <div className="added" role="status">
          {notice} <Link href="/tcg/cart">Review cart →</Link>
          <button aria-label="Dismiss" onClick={() => notify("")}>
            ×
          </button>
        </div>
      )}
      {basketPage ? (
        <Basket cart={cart} />
      ) : item ? (
        <>
          <Link href={"/tcg/" + item.game}>← {games[item.game]}</Link>
          <section className="detail">
            <Art x={item} variant={variant} />
            <div>
              <small>
                {games[item.game]} / {types[item.kind]}
              </small>
              <h1>{item.title}</h1>
              <h3>
                {money(offer?.cents ?? item.cents)}
                {offer && (
                  <small>
                    {offer.units
                      ? offer.units + " available for pickup"
                      : "Sold out • ask about restock"}
                  </small>
                )}
              </h3>
              {options && options.length > 1 && (
                <div className="choices">
                  {options.map((o, i) => (
                    <button
                      key={o.id}
                      aria-pressed={variant === i}
                      onClick={() => choose(i)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
              {options && ["preorders", "singles"].includes(item.kind) && (
                <small>Example shown · {options[variant].label}</small>
              )}
              <p>{item.description}</p>
              <p>
                {offer?.units
                  ? "Pay through Square for pickup in Emporia. Wait for confirmation before visiting."
                  : "Request availability and pricing. Requests do not reserve stock."}
              </p>
              <button className="cta" onClick={() => add(item, variant)}>
                Add to cart
              </button>
              <p>
                <a href={mail}>Email a request →</a>{" "}
                <a href="tel:+16207797158">Call (620) 779-7158</a>
              </p>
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
            Pay through Square for stocked items. Request a quote for anything
            else. Pickup in Emporia.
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
          <button
            type="button"
            className="stockToggle"
            aria-pressed={available}
            onClick={() => filterStock(!available)}
          >
            {available ? "✓ In stock only" : "Show in stock only"}
          </button>
          <div role="status">
            {list.length} results ·{" "}
            <button
              onClick={() => {
                filterStock(false);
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
              <article className="productWrap" key={x.slug}>
                <Link className="tile" href={url(x)}>
                  <Art x={x} />
                  <div>
                    <small>
                      {types[x.kind]} · {games[x.game]}
                    </small>
                    <h3>{x.title}</h3>
                    {x.kind === "preorders" && <small>Example packaging</small>}
                    {x.kind === "singles" && <small>Example printing</small>}
                    <span>
                      {best(x) && Object.keys(x.offers ?? {}).length > 1
                        ? "From "
                        : ""}
                      {money(best(x)?.cents ?? x.cents)} →
                    </span>
                    {best(x) && (
                      <small>
                        {best(x).units
                          ? "In stock · Emporia"
                          : "Sold out · request"}
                      </small>
                    )}
                  </div>
                </Link>
                {galleries[x.slug]?.length > 1 ? (
                  <Link className="quickAdd" href={url(x)}>
                    Choose option →
                  </Link>
                ) : (
                  <button className="quickAdd" onClick={() => add(x)}>
                    + Add to cart
                  </button>
                )}
              </article>
            ))}
          </div>
          <a href={mail}>Can’t find it? Request a product →</a>
        </>
      )}
      <footer>
        Pickup · 22 E. 5th Ave, Emporia, KS{" "}
        <Link href="/gaming">Play in store →</Link>
        <Link href="/buy-sell-trade">Buy, sell &amp; trade →</Link>
        <Link href="/collector-hub">Collector Hub →</Link>
        <Link href="/arcade">Card Arcade →</Link>
      </footer>
    </div>
  );
}
