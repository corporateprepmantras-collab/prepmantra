"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { slugSegmentForUrl } from "@/lib/productPaths";

const WHATSAPP_NUMBER = "919871952577";
// Phones start with this many exams; a button shows the rest.
const MOBILE_INITIAL_ROWS = 20;

const whatsappLink = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

const formatPrice = (value, symbol) => {
  const num = Number(String(value || "").replace(/[,\s]/g, ""));
  if (!Number.isFinite(num) || num <= 0) return null;
  return `${symbol}${num.toLocaleString("en-IN")}`;
};

const sortByCode = (products) =>
  [...products].sort((a, b) =>
    String(a.sapExamCode || "")
      .trim()
      .localeCompare(String(b.sapExamCode || "").trim(), "en", {
        sensitivity: "base",
        numeric: true,
      }),
  );

const needsQuote = (product) =>
  product.showWpConnect ||
  (!formatPrice(product.dumpsPriceInr, "₹") &&
    !formatPrice(product.dumpsPriceUsd, "$"));

function Price({ product }) {
  const inr = formatPrice(product.dumpsPriceInr, "₹");
  const usd = formatPrice(product.dumpsPriceUsd, "$");
  const mrp = formatPrice(product.dumpsMrpInr, "₹");

  if (needsQuote(product)) {
    return (
      <a
        href={whatsappLink(
          `Hi, I'm interested in ${product.title || product.sapExamCode}`,
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-green-700 hover:text-green-800 hover:underline"
      >
        <FaWhatsapp className="h-4 w-4 shrink-0" aria-hidden="true" />
        Get best price
      </a>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 whitespace-nowrap tabular-nums">
      <span className="text-base font-bold text-gray-900">{inr || usd}</span>
      {inr && usd && <span className="text-sm text-gray-500">{usd}</span>}
      {inr && mrp && mrp !== inr && (
        <span className="text-xs text-gray-500 line-through">{mrp}</span>
      )}
    </span>
  );
}

// One table for every screen: columns from tablet up, stacked rows on phones.
export default function ProductsList({ products, coursename }) {
  const [showAll, setShowAll] = useState(false);
  const rows = sortByCode(Array.isArray(products) ? products : []);
  const showSupport = !coursename.toLowerCase().includes("sap");
  const hiddenCount = showAll ? 0 : rows.length - MOBILE_INITIAL_ROWS;

  const hrefFor = (product) =>
    `/itcertifications/${coursename}/${slugSegmentForUrl(product.slug)}`;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="block w-full text-left md:table">
        <thead className="hidden bg-[#0f3a45] text-white md:table-header-group">
          <tr>
            <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-sm font-semibold">
              Exam code
            </th>
            <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-sm font-semibold">
              Exam name
            </th>
            <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-sm font-semibold">
              Price
            </th>
            <th scope="col" className="px-5 py-3.5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody className="block divide-y divide-gray-100 md:table-row-group">
          {rows.map((product, index) => (
            <tr
              key={product._id}
              className={`${
                !showAll && index >= MOBILE_INITIAL_ROWS ? "hidden" : "grid"
              } grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3.5 transition-colors hover:bg-orange-50/50 md:table-row md:p-0`}
            >
              <td className="col-span-2 block md:table-cell md:whitespace-nowrap md:px-5 md:py-4">
                <Link
                  href={hrefFor(product)}
                  prefetch={false}
                  className="inline-block rounded-md bg-[#0f3a45]/[0.07] px-2 py-1 text-[13px] font-bold tracking-wide text-[#0f3a45] hover:bg-[#0f3a45]/[0.14]"
                >
                  {product.sapExamCode}
                </Link>
              </td>

              <td className="col-span-2 block pb-1.5 pt-2 md:table-cell md:w-full md:px-5 md:py-4">
                <Link
                  href={hrefFor(product)}
                  prefetch={false}
                  className="text-[15px] font-medium leading-snug text-gray-800 hover:text-orange-700 md:text-sm"
                >
                  {product.title}
                </Link>
              </td>

              <td className="block md:table-cell md:whitespace-nowrap md:px-5 md:py-4">
                <Price product={product} />
              </td>

              <td className="block md:table-cell md:whitespace-nowrap md:px-5 md:py-4">
                <div className="flex items-center justify-end gap-2">
                  {showSupport && (
                    <a
                      href={whatsappLink(
                        `Hi, I'm interested in ${product.sapExamCode} Exam Support`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Exam support for ${product.sapExamCode} on WhatsApp`}
                      className={`${
                        needsQuote(product) ? "hidden md:inline-flex" : "inline-flex"
                      } h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-green-200 px-2.5 text-sm font-semibold text-green-700 hover:bg-green-50`}
                    >
                      <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden lg:inline">Exam support</span>
                    </a>
                  )}
                  <Link
                    href={hrefFor(product)}
                    prefetch={false}
                    aria-label={`View details for ${product.sapExamCode}`}
                    className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#c2410c] px-3 md:px-3.5 text-sm font-semibold text-white hover:bg-[#9a3412]"
                  >
                    View details
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="flex w-full items-center justify-center gap-1.5 border-t border-gray-200 bg-gray-50 py-4 text-[15px] font-semibold text-[#0f3a45] md:hidden"
        >
          Show all {rows.length} exams
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
