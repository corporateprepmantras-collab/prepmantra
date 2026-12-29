"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { slugSegmentForUrl } from "@/lib/productPaths";

const hrefFor = (product) => {
  const category = String(product.category || "sap")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  return `/itcertifications/${encodeURIComponent(category)}/${slugSegmentForUrl(product.slug || product.title)}`;
};

const plainText = (html) =>
  String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

function ProductCard({ product }) {
  return (
    <li className="flex w-[78%] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm sm:w-[280px]">
      <Link href={hrefFor(product)} prefetch={false} className="group flex grow flex-col">
        <div className="relative h-40 bg-orange-50">
          <img
            src="/product.jpeg"
            alt=""
            className="h-full w-full object-contain p-3"
            loading="lazy"
            decoding="async"
            draggable="false"
          />
          {product.isPopular && (
            <span className="absolute right-2 top-2 rounded-full bg-[#c2410c] px-2.5 py-1 text-xs font-semibold text-white">
              Popular
            </span>
          )}
        </div>

        <div className="flex grow flex-col p-4">
          <h3 className="text-base font-bold text-gray-900 group-hover:text-[#c2410c]">
            {product.sapExamCode || product.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-600">
            {plainText(product.title) ||
              plainText(product.Description) ||
              "Exam preparation material"}
          </p>
          <div className="mt-3 flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-orange-400 text-orange-400" aria-hidden="true" />
            ))}
            <span className="ml-1 text-xs text-gray-600">(4.8)</span>
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4">
        {product.showWpConnect ? (
          <a
            href={`https://wa.me/919911876877?text=${encodeURIComponent(`Hi, I'm interested in ${product.title || product.sapExamCode}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-green-600 text-sm font-semibold text-green-700 hover:bg-green-50"
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            Ask on WhatsApp
          </a>
        ) : (
          <Link
            href={hrefFor(product)}
            prefetch={false}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c2410c] text-sm font-semibold text-white hover:bg-[#9a3412]"
          >
            View details
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </li>
  );
}

// A plain scrolling row: swiping, trackpads and keyboards all work natively.
export default function ExamDumpsSlider({ products = [] }) {
  const rowRef = useRef(null);

  if (!products.length) return null;

  const scroll = (direction) =>
    rowRef.current?.scrollBy({
      left: direction * rowRef.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  const arrow =
    "flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-800 hover:bg-gray-50";

  return (
    <div className="w-full bg-white py-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4 px-4 sm:px-6">
          <div>
            <h2 className="text-2xl font-bold leading-tight text-gray-900 md:text-4xl">
              Most <span className="text-[#c2410c]">Popular</span> IT
              Certification Products
            </h2>
            <p className="mt-2 text-base text-gray-600">
              Get certified with our premium exam preparation materials
            </p>
          </div>

          {products.length > 1 && (
            <div className="hidden shrink-0 gap-2 sm:flex">
              <button type="button" onClick={() => scroll(-1)} className={arrow} aria-label="Previous products">
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => scroll(1)} className={arrow} aria-label="Next products">
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <ul
          ref={rowRef}
          className="flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:scroll-px-6 sm:px-6"
        >
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </ul>
      </div>
    </div>
  );
}
