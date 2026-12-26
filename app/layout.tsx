import type { Metadata } from "next";
import { Hind_Siliguri, Source_Sans_3 } from "next/font/google";
import { Nav } from "@/components/Nav";
import { RoleSwitch } from "@/components/RoleSwitch";
import { StoreProvider } from "@/components/StoreProvider";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "VisaPath AI",
  description:
    "Case workflow for immigration attorneys and visa consultants. Synthetic demo data. Not legal advice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sourceSans.variable} ${hind.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <StoreProvider>
          <a href="#content" className="skip-link">
            Skip to content
          </a>
          <Nav />
          <div className="mx-auto flex w-full max-w-6xl justify-end px-3 pt-3 sm:px-4">
            <RoleSwitch />
          </div>
          <div id="content" className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-4 sm:py-8">{children}</div>
          <footer className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-5 text-sm text-[var(--muted)]">
            VisaPath AI demo for Shapla Study Visa Desk. Synthetic data only. Not legal advice.
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
