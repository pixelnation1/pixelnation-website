"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  isNavLinkActive,
  isRepairsNavActive,
  PRIMARY_NAV_LINKS,
  REPAIRS_DROPDOWN_LINKS,
  SITE,
} from "@/lib/site";

import { AccountNavLink } from "@/components/auth/AccountNavLink";

function ChevronIcon({ open }: { open?: boolean }) {
  return (
    <svg
      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function navLinkClass(active: boolean, desktop = true) {
  const base = desktop
    ? "rounded-md px-2 py-2 text-xs font-medium transition-colors duration-200 xl:px-2 2xl:text-sm whitespace-nowrap"
    : "flex min-h-11 items-center rounded-lg px-3 py-3 text-sm font-medium transition-colors duration-200";
  return active
    ? `${base} text-accent`
    : `${base} text-muted hover:text-accent`;
}

function dropdownLinkClass(active: boolean) {
  return `flex min-h-11 items-center rounded-md px-4 py-3 text-sm transition-colors duration-200 ${
    active
      ? "bg-accent/15 text-accent"
      : "text-muted hover:bg-accent/10 hover:text-accent"
  }`;
}

type DesktopDropdownProps = {
  label: string;
  href: string;
  active: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  menuId: string;
  ariaLabel: string;
  links: readonly { label: string; href: string }[];
  pathname: string;
  currentPageOnly?: boolean;
};

function DesktopDropdown({
  label,
  href,
  active,
  open,
  setOpen,
  menuId,
  ariaLabel,
  links,
  pathname,
  currentPageOnly,
}: DesktopDropdownProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open, setOpen]);

  return (
    <div
      ref={navRef}
      className="relative"
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="flex items-center">
        <Link
          href={href}
          className={`${navLinkClass(active)} rounded-r-none pr-1`}
          aria-current={
            currentPageOnly
              ? pathname === href
                ? "page"
                : undefined
              : active
                ? "page"
                : undefined
          }
        >
          {label}
        </Link>
        <button
          type="button"
          className={`${navLinkClass(active)} flex items-center rounded-l-none pl-0.5 pr-1.5`}
          aria-expanded={open}
          aria-controls={menuId}
          ref={toggle}
          aria-label={ariaLabel}
          onClick={() => setOpen(!open)}
        >
          <ChevronIcon open={open} />
        </button>
      </div>

      <div
        id={menuId}
        hidden={!open}
        className="absolute left-0 top-full z-50 pt-2"
      >
        <ul className="min-w-[220px] overflow-hidden rounded-xl border border-card-border bg-card py-1.5 shadow-lg shadow-black/30">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={dropdownLinkClass(isNavLinkActive(pathname, link.href))}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

type MobileAccordionProps = {
  label: string;
  active: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  menuId: string;
  links: readonly { label: string; href: string }[];
  pathname: string;
  onNavigate: () => void;
};

function MobileAccordion({
  label,
  active,
  open,
  setOpen,
  menuId,
  links,
  pathname,
  onNavigate,
}: MobileAccordionProps) {
  return (
    <li>
      <button
        type="button"
        className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors duration-200 ${
          active ? "text-accent" : "text-muted hover:bg-card hover:text-accent"
        }`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        {label}
        <ChevronIcon open={open} />
      </button>
      {open ? (
        <ul
          id={menuId}
          className="mt-1 space-y-0.5 rounded-lg border border-card-border bg-card py-1.5 pl-2"
        >
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={dropdownLinkClass(isNavLinkActive(pathname, link.href))}
                onClick={onNavigate}
                aria-current={
                  isNavLinkActive(pathname, link.href) ? "page" : undefined
                }
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function Header() {
  const pathname = usePathname();
  const printing = pathname === "/3d-printing" || pathname.startsWith("/3d-printing/");
  const start = printing ? (pathname === "/3d-printing/track" ? "/3d-printing#quote" : "#quote") : "/start-repair";
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const repairsMenuId = useId();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileRepairsOpen, setMobileRepairsOpen] = useState(false);
  const [desktopRepairsOpen, setDesktopRepairsOpen] = useState(false);

  const repairsActive = isRepairsNavActive(pathname);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    setMobileRepairsOpen(false);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      closeMobile();
      setDesktopRepairsOpen(false);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [pathname, closeMobile]);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onResize = () => {
      if (desktop.matches) closeMobile();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobile();
        menuButtonRef.current?.focus();
      }
    };
    const onOutsideInteraction = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) closeMobile();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutsideInteraction);
    document.addEventListener("focusin", onOutsideInteraction);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutsideInteraction);
      document.removeEventListener("focusin", onOutsideInteraction);
      desktop.removeEventListener("change", onResize);
    };
  }, [mobileOpen, closeMobile]);


  const contactLinks: {label:string;href:string}[] = PRIMARY_NAV_LINKS.filter(l=>l.href!=="/").map(l=>({label:l.label,href:l.href}));
  contactLinks.splice(2,0,{label:"Collector Hub",href:"/collector-hub"});

  return (
    <>
    <header ref={headerRef} className="sticky top-0 z-50 border-b border-card-border bg-background/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-[1480px] items-center gap-3 px-4 py-3 lg:gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          onClick={closeMobile}
        >
          <Image
            src="/images/pixellogo.png"
            alt={`${SITE.name} logo`}
            width={182}
            height={52}
            className="h-9 w-auto sm:h-12"
            priority
          />
        </Link>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-0 xl:gap-0.5 xl:flex"
          aria-label="Main"
        >
          <Link
            href="/"
            className={navLinkClass(isNavLinkActive(pathname, "/"))}
          >
            Home
          </Link>

          <DesktopDropdown
            label="Repair Services"
            href="/repairs"
            active={repairsActive}
            open={desktopRepairsOpen}
            setOpen={setDesktopRepairsOpen}
            menuId={repairsMenuId}
            ariaLabel="Toggle repair services menu"
            links={REPAIRS_DROPDOWN_LINKS}
            pathname={pathname}
          />

          {contactLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={navLinkClass(isNavLinkActive(pathname, link.href))}
              aria-current={isNavLinkActive(pathname, link.href) ? "page" : undefined}
            >
              {link.label}{link.href==="/collector-hub" && <span className="ml-1 rounded bg-amber-300 px-1 py-0.5 text-[9px] font-bold text-black">BETA</span>}
            </Link>
          ))}

          <AccountNavLink
            className={navLinkClass}
            pathname={pathname}
          />
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <a
            href={SITE.phoneHref}
            className="hidden min-h-11 items-center whitespace-nowrap rounded-lg px-3 py-2.5 text-xs font-semibold text-foreground hover:text-accent 2xl:inline-flex"
            aria-label={`Call PixelNation at ${SITE.phone}`}
          >
            Call Now
          </a>

          <Link
            href={start}
            onClick={closeMobile}
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-accent px-3 text-xs font-semibold text-background transition-colors hover:bg-accent-hover sm:px-4 sm:text-sm"
          >
            {printing ? "Start a print" : "Request a Repair"}
          </Link>

          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 flex-col items-center justify-center gap-1.5 rounded-lg border border-card-border p-2.5 xl:hidden"
            aria-expanded={mobileOpen}
            ref={menuButtonRef}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => mobileOpen ? closeMobile() : setMobileOpen(true)}
          >
            <span
              className={`block h-0.5 w-5 bg-foreground transition ${mobileOpen ? "translate-y-2 rotate-45" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 bg-foreground transition ${mobileOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 bg-foreground transition ${mobileOpen ? "-translate-y-2 -rotate-45" : ""}`}
            />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-nav-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-73px)] overflow-y-auto overscroll-contain border-b border-t border-card-border bg-background px-4 py-4 shadow-xl xl:hidden"
          aria-label="Mobile"
        >
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href="/"
                className={navLinkClass(isNavLinkActive(pathname, "/"), false)}
                onClick={closeMobile}
                aria-current={pathname === "/" ? "page" : undefined}
              >
                Home
              </Link>
            </li>

            <MobileAccordion
              label="Repair Services"
              active={repairsActive}
              open={mobileRepairsOpen}
              setOpen={setMobileRepairsOpen}
              menuId={`${repairsMenuId}-mobile`}
              links={REPAIRS_DROPDOWN_LINKS}
              pathname={pathname}
              onNavigate={closeMobile}
            />

            {contactLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={navLinkClass(isNavLinkActive(pathname, link.href), false)}
                  onClick={closeMobile}
                  aria-current={isNavLinkActive(pathname, link.href) ? "page" : undefined}
                >
                  {link.label}{link.href==="/collector-hub" && <span className="ml-1 rounded bg-amber-300 px-1 py-0.5 text-[9px] font-bold text-black">BETA</span>}
                </Link>
              </li>
            ))}

            <li>
              <AccountNavLink
                className={(active) => navLinkClass(active, false)}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            </li>

            <li className="pt-2">
              <a
                href={SITE.phoneHref}
                className="flex min-h-11 items-center justify-center rounded-lg bg-accent px-3 py-3 text-center text-sm font-semibold text-background transition-colors duration-200 hover:bg-accent-hover"
                aria-label={`Call PixelNation at ${SITE.phone}`}
                onClick={closeMobile}
              >
                Call Now
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
    {!mobileOpen && !/^\/(admin|account|auth|login|start-repair|checkout|cart)(\/|$)/.test(pathname) && !pathname.endsWith("/request") && (
      <nav aria-label={printing ? "Quick print actions" : "Quick repair actions"} className="repair-actions fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1.4fr_1fr] items-center gap-1 border-t border-white/15 bg-background px-2 pt-2 text-center text-sm font-semibold shadow-2xl md:hidden print:hidden">
        <a className="flex min-h-12 items-center justify-center text-foreground" href={SITE.phoneHref} aria-label="Call PixelNation">Call</a>
        <a className="flex min-h-12 items-center justify-center rounded-xl bg-accent text-background" href={start}>{printing ? "Start a print" : "Start repair"}</a>
        <a className="flex min-h-12 items-center justify-center text-foreground" href={printing ? "/3d-printing/track" : "/#track-repair"}>{printing ? "Track print" : "Track repair"}</a>
      </nav>
    )}
    </>
  );
}
