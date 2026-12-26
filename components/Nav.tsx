"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS = [
  {
    label: "Product",
    links: [
      { href: "/", label: "Home" },
      { href: "/app/", label: "Cases" },
      { href: "/features/", label: "Features" },
    ],
  },
  {
    label: "Demo",
    links: [
      { href: "/demo-user/", label: "User demo" },
      { href: "/demo-admin/", label: "Admin demo" },
      { href: "/admin/", label: "Admin" },
    ],
  },
  {
    label: "Trust",
    links: [
      { href: "/data/", label: "Data" },
      { href: "/security/", label: "Security" },
      { href: "/architecture/", label: "Architecture" },
      { href: "/audit/", label: "Audit" },
    ],
  },
  {
    label: "Launch",
    links: [
      { href: "/presentation/", label: "Presentation" },
      { href: "/pitchdeck/", label: "Pitch" },
      { href: "/launch/", label: "Launch" },
    ],
  },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-3 py-3 sm:px-4 sm:py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Link href="/" className="text-lg font-semibold text-[var(--foreground)] no-underline">
            VisaPath AI
          </Link>
          <p className="text-xs text-[var(--muted)] sm:text-sm">
            Demo role switch is not a login. Not legal advice.
          </p>
        </div>
        <nav aria-label="Main" className="grid gap-2">
          {GROUPS.map((group) => (
            <div key={group.label} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
              <span className="mr-1 text-[var(--muted)]">{group.label}</span>
              {group.links.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname === link.href || pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={active ? "nav-link nav-link-active" : "nav-link text-[var(--foreground)]"}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </header>
  );
}
