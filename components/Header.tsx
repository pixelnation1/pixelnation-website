"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AccountNavLink } from "@/components/auth/AccountNavLink";
import { isNavLinkActive, isRepairsNavActive, PS5_HDMI_PATH, XBOX_REPAIR_PATH, SITE } from "@/lib/site";

type Item = { label: string; href: string };
type Group = { label: string; links: readonly Item[] };

const groups: (Item | Group)[] = [
  {
    label: "Repair",
    links: [
      { label: "All repair services", href: "/repairs" },
      { label: "Pricing & estimates", href: "/#find-a-repair" },
      { label: "Phones & tablets", href: "/phone-repair" },
      { label: "Computers", href: "/computer-repair" },
      { label: "Game consoles", href: "/console-repair" },
      { label: "On-site appliance repair", href: "/appliance-repair" },
      { label: "Data recovery", href: "/data-recovery" },
      { label: "Board repair", href: "/board-repair" },
      { label: "PS5 HDMI repair", href: PS5_HDMI_PATH },
      { label: "Xbox Series X/S repair", href: XBOX_REPAIR_PATH },
      { label: "Android software repair", href: "/mobile-software-repair" },
      { label: "For repair shops", href: "/repair-partners" },
    ],
  },
  { label: "Mail-In Repair", href: "/mail-in-repair" },
  {
    label: "Shop",
    links: [
      { label: "Shop trading cards", href: "/tcg" },
      { label: "3D Print Lab", href: "/3d-printing" },
      { label: "Inventor Lab", href: "/3d-printing/inventor-lab" },
      { label: "Track a print", href: "/3d-printing/track" },
    ],
  },
  { label: "Academy", href: "/training" },
  {
    label: "Community",
    links: [
      { label: "Local card store", href: "/trading-card-store-emporia-ks" },
      { label: "Gaming & events", href: "/gaming" },
      { label: "Sell your cards", href: "/buy-sell-trade" },
      { label: "Collector Hub", href: "/collector-hub" },
      { label: "Card Arcade", href: "/arcade" },
      { label: "PixelNation TechLab", href: "/techlab" },
      { label: "Repair bench", href: "/repair-bench" },
      { label: "Technician resources", href: "/technician-resources" },
      { label: "Blog", href: "/blog" },
    ],
  },
  { label: "Contact", href: "/contact" },
];

function navClass(active: boolean) {
  return (
    "inline-flex min-h-11 w-full items-center justify-between gap-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold hover:bg-white/5 hover:text-accent lg:w-auto lg:px-1.5 lg:text-[13px] xl:px-3 xl:text-sm " +
    (active ? "text-accent" : "text-foreground")
  );
}

const accountClass = (active: boolean) =>
  "inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:text-accent lg:min-h-8 lg:px-0 lg:text-xs " +
  (active ? "text-accent" : "text-muted");

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();
  const printing = pathname === "/3d-printing" || pathname.startsWith("/3d-printing/");
  const mail = pathname === "/mail-in-repair";
  const inventor = pathname === "/3d-printing/inventor-lab";
  const start = inventor ? "#start" : printing
    ? ["/3d-printing/track", "/3d-printing/confirmation"].includes(pathname)
      ? "/3d-printing#quote"
      : "#quote"
    : mail
      ? "#mail-in-request"
      : "/start-repair";
  const action = inventor ? "Plan project" : printing ? "Start a print" : mail ? "Start mail-in" : "Start Repair";
  const track = inventor ? "#track" : printing ? "/3d-printing/track" : mail ? "#track-mail-in" : "/#track-repair";
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const controls = useRef(new Map<string, HTMLButtonElement>());
  const id = useId();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const close = useCallback(() => {
    setMenu(false);
    setExpanded(null);
  }, []);

  useEffect(() => {
    if (!menu && !expanded) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
      else if (expanded && !(e.target as Element).closest("nav[aria-label=Main]")) setExpanded(null);
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (expanded) {
        controls.current.get(expanded)?.focus();
        setExpanded(null);
      } else {
        trigger.current?.focus();
        close();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    window.addEventListener("popstate", close);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", close);
      desktop.removeEventListener("change", close);
    };
  }, [menu, expanded, close]);

  // Keep fixed shortcuts for browsing. Once the request is on screen its
  // own submit action takes priority, including after the keyboard closes.
  const [bookingVisible, setBookingVisible] = useState(false);
  useEffect(() => {
    const target = ({
      "/contact": "contact-form",
      "/mail-in-repair": "mail-in-request",
      "/repair-partners": "partner-application",
    } as Record<string, string>)[pathname];
    if (!target || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setBookingVisible(entry.isIntersecting));
    const watch = () => {
      const card = document.getElementById(target);
      if (!card) return false;
      observer.observe(card);
      return true;
    };
    // A streamed page can mount after the shared header.
    const pending = new MutationObserver(() => { if (watch()) pending.disconnect(); });
    if (!watch()) pending.observe(document.body, { childList: true, subtree: true });
    return () => {
      pending.disconnect();
      observer.disconnect();
      setBookingVisible(false);
    };
  }, [pathname]);

  const community = groups.find((g) => g.label === "Community");
  const inCommunity =
    community && "links" in community && community.links.some((l) => isNavLinkActive(pathname, l.href));
  const quick =
    pathname !== "/arcade" &&
    pathname !== "/training/workshops/student" &&
    !menu &&
    !/^\/(admin|account|auth|login|start-repair|checkout|cart|tcg)(\/|$)/.test(pathname) &&
    !pathname.endsWith("/request") &&
    pathname !== "/3d-printing/cart";

  return (
    <>
      <header
        ref={header}
        className="pn-header sticky top-0 z-50 border-b border-white/15 bg-background print:hidden"
      >
        <div className="hidden bg-[#0b243f] lg:block">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 text-xs font-medium text-muted">
            <a
              href="/#visit"
              onClick={close}
              className="mr-auto inline-flex min-h-8 items-center gap-2 hover:text-white"
            >
              <Icon path="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z" />
              {SITE.address.streetLine1}, Emporia, KS{" "}
              <span className="text-accent-secondary">Hours &amp; directions</span>
            </a>
            <a
              href={SITE.phoneHref}
              onClick={close}
              className="inline-flex min-h-8 items-center gap-2 hover:text-white"
            >
              <Icon path="M4 3h4l2 5-3 2a16 16 0 0 0 7 7l2-3 5 2v4q0 2-3 1A20 20 0 0 1 3 6Q2 3 4 3Z" />
              {SITE.phone}
            </a>
            <AccountNavLink className={accountClass} pathname={pathname} onNavigate={close} />
          </div>
        </div>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link
            href="/"
            aria-label="PixelNation home"
            onClick={close}
            className="flex shrink-0 items-center gap-1.5"
          >
            <Image
              src="/images/pixellogo.png"
              alt=""
              width={52}
              height={52}
              loading="eager"
              className="h-11 w-11 mix-blend-screen sm:h-[52px] sm:w-[52px]"
            />
            <span className="text-base font-extrabold tracking-tight min-[360px]:text-lg sm:text-xl">
              Pixel<span className="text-accent">Nation</span>
            </span>
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3 lg:order-last lg:ml-0 lg:gap-2 xl:gap-3">
            <a
              href={track}
              onClick={close}
              className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-xs font-semibold text-accent-secondary hover:underline min-[375px]:text-sm"
            >
              <span className="hidden min-[390px]:block">
                <Icon path="M4 7l8-4 8 4v10l-8 4-8-4ZM4 7l8 4 8-4m-8 4v10M8 5l8 4" />
              </span>
              {inventor ? "Track inquiry" : printing ? "Track Print" : "Track Repair"}
            </a>
            <Link
              href={start}
              onClick={close}
              className="hidden min-h-11 items-center whitespace-nowrap rounded-lg bg-accent px-4 text-sm font-bold text-background hover:bg-accent-hover sm:inline-flex"
            >
              {action}
            </Link>
            <button
              ref={trigger}
              type="button"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-controls={id}
              aria-expanded={menu}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 lg:hidden"
              onClick={() => (menu ? close() : setMenu(true))}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d={menu ? "M5 5l14 14M5 19 19 5" : "M3 6h18M3 12h18M3 18h18"} />
              </svg>
            </button>
          </div>
          <nav
            aria-label="Main"
            id={id}
            className={
              (menu ? "block " : "hidden ") +
              "absolute inset-x-0 top-full max-h-[calc(100dvh-4.1rem)] overflow-y-auto overscroll-contain border-y border-white/15 bg-background px-3 py-3 shadow-2xl lg:static lg:block lg:max-h-none lg:overflow-visible lg:border-0 lg:p-0 lg:shadow-none"
            }
          >
            <ul className="lg:flex lg:items-center">
              {groups.map((group) => {
                if ("href" in group)
                  return (
                    <li key={group.label}>
                      <Link
                        className={navClass(isNavLinkActive(pathname, group.href))}
                        href={group.href}
                        onClick={close}
                        aria-current={pathname === group.href ? "page" : undefined}
                      >
                        {group.label}
                      </Link>
                    </li>
                  );
                const open = expanded === group.label;
                const active =
                  group.label === "Repair"
                    ? !mail && !inCommunity && (isRepairsNavActive(pathname) || pathname === "/start-repair")
                    : group.links.some((link) => isNavLinkActive(pathname, link.href));
                const panel = id + "-" + group.label;
                return (
                  <li
                    key={group.label}
                    className="relative"
                    onBlur={(e) => {
                      if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
                        setExpanded(null);
                    }}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panel}
                      ref={(el) => {
                        if (el) controls.current.set(group.label, el);
                        else controls.current.delete(group.label);
                      }}
                      onClick={() => setExpanded(open ? null : group.label)}
                      className={navClass(open || active) + " cursor-pointer"}
                    >
                      {group.label}
                      <svg
                        aria-hidden="true"
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        className={open ? "rotate-180" : ""}
                      >
                        <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.8" fill="none" />
                      </svg>
                    </button>
                    <div id={panel} hidden={!open} className="z-50 lg:absolute lg:left-0 lg:top-full lg:pt-3">
                      <ul
                        className={
                          "grid max-h-none gap-x-2 rounded-xl border border-white/15 bg-card p-2 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:shadow-2xl " +
                          (group.label === "Repair" ? "sm:grid-cols-2 lg:w-[480px]" : "lg:w-60")
                        }
                      >
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={close}
                              aria-current={pathname === link.href ? "page" : undefined}
                              className="flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted hover:bg-white/10 hover:text-white aria-[current=page]:text-accent"
                            >
                              {link.label}
                              {link.href === "/collector-hub" && (
                                <span className="rounded bg-accent px-1.5 text-[10px] font-bold text-background">
                                  BETA
                                </span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
              <li className="mt-2 flex flex-wrap items-center justify-between border-t border-white/15 pt-2 lg:hidden">
                <a href="/#visit" className={navClass(false)} onClick={close}>
                  Hours &amp; directions
                </a>
                <a
                  href={SITE.phoneHref}
                  className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-accent-secondary"
                  onClick={close}
                >
                  {SITE.phone}
                </a>
                <AccountNavLink className={accountClass} pathname={pathname} onNavigate={close} />
              </li>
            </ul>
          </nav>
        </div>
      </header>
      {quick && (
        <nav
          aria-label={printing ? "Quick print actions" : "Quick repair actions"}
          hidden={bookingVisible}
          className="repair-actions fixed inset-x-0 bottom-0 z-40 grid grid-cols-[0.8fr_1.3fr_1.2fr] items-center gap-1 border-t border-white/15 bg-background px-2 pt-2 text-center text-[13px] font-semibold shadow-2xl min-[365px]:text-sm md:hidden print:hidden"
        >
          <a
            className="flex min-h-12 items-center justify-center"
            href={SITE.phoneHref}
            aria-label="Call PixelNation"
          >
            Call
          </a>
          <a
            className="flex min-h-12 items-center justify-center rounded-xl bg-accent text-background"
            href={start}
          >
            {action}
          </a>
          <a
            className="flex min-h-12 items-center justify-center"
            href={printing || mail ? track : "/mail-in-repair"}
          >
            {inventor ? "Track inquiry" : printing ? "Track print" : mail ? "Track mail-in" : "Mail-In Repair"}
          </a>
        </nav>
      )}
    </>
  );
}
