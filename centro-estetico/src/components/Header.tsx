"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";

const links = [
  { href: "/trattamenti", label: "Trattamenti" },
  { href: "/#centro", label: "Il centro" },
  { href: "/#contatti", label: "Orari e contatti" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-ivory/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between sm:h-20">
        <Link href="/" aria-label="Torna alla home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Principale">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-ink/80 transition hover:text-iris">
              {l.label}
            </Link>
          ))}
          <Link href="/prenota" className="btn-primary !px-5 !py-2.5">
            Prenota
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Chiudi menu" : "Apri menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" className="border-t border-line bg-ivory md:hidden" aria-label="Menu mobile">
          <div className="container-x flex flex-col py-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="py-3 text-base" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link href="/prenota" className="btn-primary mt-2 mb-2" onClick={() => setOpen(false)}>
              Prenota un trattamento
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
