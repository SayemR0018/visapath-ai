"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/app/", label: "Cases" },
  { href: "/features/", label: "Features" },
  { href: "/demo-user/", label: "User demo" },
  { href: "/demo-admin/", label: "Admin demo" },
  { href: "/admin/", label: "Admin" },
  { href: "/data/", label: "Data" },
  { href: "/security/", label: "Security" },
  { href: "/architecture/", label: "Architecture" },
  { href: "/audit/", label: "Audit" },
  { href: "/presentation/", label: "Presentation" },
  { href: "/pitchdeck/", label: "Pitch" },
  { href: "/launch/", label: "Launch" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-[var(--line)] bg-[var(--background)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <Link href="/" className="text-lg font-semibold text-[var(--foreground)] no-underline">
            VisaPath AI
          </Link>
          <p className="text-sm text-[var(--muted)]">
            Demo role switch is not a login. Not legal advice.
          </p>
        </div>
        <nav aria-label="Main" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  active
                    ? "font-semibold text-[var(--accent)] no-underline"
                    : "text-[var(--foreground)] no-underline hover:text-[var(--accent)]"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
