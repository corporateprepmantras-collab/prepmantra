"use client";

import { usePathname } from "next/navigation";
import { Archivo } from "next/font/google";
import "@/styles/site-theme.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

const HIDE_NAV_PATH_PREFIXES = [];
const HIDE_FOOTER_PATH_PREFIXES = ["/dashboard/admin"];

// Pages that get the teal title band. See src/styles/site-theme.css.
const BAND_PAGES = [
  "contact",
  "blogs",
  "guarantee",
  "terms",
  "privacy-policy",
  "refund-policy",
  "itcertifications",
  "itcertifications-2",
  "itcertifications-3",
  "cart",
  "search",
  "auth-2",
];

// "/itcertifications/aws" becomes "itcertifications-2"
function pageKey(pathname) {
  const parts = (pathname || "/").split("/").filter(Boolean);
  if (!parts.length) return "home";
  return parts.length > 1 ? parts[0] + "-" + parts.length : parts[0];
}

export default function LayoutShell({ navbar, footer, children }) {
  const pathname = usePathname();
  const hideNav = pathname
    ? HIDE_NAV_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
    : false;
  const hideFooter = pathname
    ? HIDE_FOOTER_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
    : false;

  const page = pageKey(pathname);
  const themed = page !== "home" && !pathname?.startsWith("/dashboard/admin");

  return (
    <>
      {!hideNav && navbar && (
        <header className="sticky top-0 z-50 w-full">{navbar}</header>
      )}
      <main
        id="main-content"
        className={"flex-1 w-full" + (themed ? " pm " + archivo.variable : "")}
        data-page={page}
        role="main"
      >
        {themed && BAND_PAGES.includes(page) && (
          <div className="pm-band" aria-hidden="true" />
        )}
        {children}
      </main>
      {!hideFooter && footer}
    </>
  );
}
