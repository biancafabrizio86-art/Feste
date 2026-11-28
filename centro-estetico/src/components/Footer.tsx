"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import OpeningHours from "./OpeningHours";
import { site } from "@/lib/site";

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-24 border-t border-line bg-sand/60">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/70">{site.description}</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Contatti</h2>
          <address className="space-y-1.5 text-sm not-italic text-ink/70">
            <p>{site.address}</p>
            <p>
              <a href={site.phoneHref} className="hover:text-iris">{site.phone}</a>
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="break-all hover:text-iris">{site.email}</a>
            </p>
          </address>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Orari</h2>
          <OpeningHours compact />
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name} {site.tagline}</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/admin" className="hover:text-ink">Area riservata</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
