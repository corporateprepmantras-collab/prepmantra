import Link from "next/link";
import { Search } from "lucide-react";
import Breadcrumbs from "@/components/public/Breadcrumbs";
import ProductsList from "./ProductsList";
import { getCategoryData } from "@/lib/categoryData";

// Text pasted into the editor is full of non-breaking spaces, which made
// lines break in the middle of words.
const plainSpaces = (html) => html.replace(/&nbsp;|\u00a0/g, " ");

/* ===========================
   ✅ Dynamic SEO Metadata
   =========================== */
export async function generateMetadata({ params }) {
  const { coursename } = params;
  const { category } = await getCategoryData(coursename);

  if (!category) {
    return {
      title: `${coursename.toUpperCase()} Exam Dumps | DumpsXpert`,
      description: `Explore verified ${coursename} dumps and practice tests at DumpsXpert.`,
      keywords: `${coursename}, ${coursename} exam dumps, ${coursename} certification`,
    };
  }

  return {
    title:
      category.metaTitle || `${category.name} Exam Dumps 2025 | DumpsXpert`,
    description:
      category.metaDescription ||
      `Get the latest ${category.name} certification exam dumps, questions, and practice tests.`,
    keywords:
      category.metaKeywords ||
      `${category.name}, ${category.name} dumps, ${category.name} questions, certification`,
    openGraph: {
      title: category.metaTitle || `${category.name} Dumps | DumpsXpert`,
      description:
        category.metaDescription ||
        `Get verified ${category.name} exam dumps and practice materials.`,
      images: [category.image || "/default-og.jpg"],
      url: `/itcertifications/${coursename}`,
    },
    twitter: {
      card: "summary_large_image",
      title: category.metaTitle || `${category.name} Dumps | DumpsXpert`,
      description:
        category.metaDescription ||
        `Prepare for ${category.name} with authentic dumps and questions.`,
      images: [category.image || "/default-og.jpg"],
    },
  };
}

/* ===========================
   ✅ FAQ Accordion Component - Optimized
   =========================== */
function FAQSection({ faqs }) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <div className="my-5 sm:my-6 md:my-7 shadow-md rounded-xl border border-gray-200 p-3.5 sm:p-4 md:p-5 bg-white">
      <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3.5 sm:mb-4 md:mb-5 text-center">
        Frequently Asked Questions
      </h2>
      <div className="space-y-2 sm:space-y-2.5 md:space-y-3">
        {faqs.map((faq, index) => (
          <details
            key={faq._id || index}
            className="group border border-gray-200 rounded-lg md:rounded-xl overflow-hidden transition-all hover:shadow-sm"
          >
            <summary className="cursor-pointer p-3 sm:p-3.5 md:p-4 bg-gray-50 hover:bg-gray-100 transition-colors flex justify-between items-center gap-2.5 sm:gap-3">
              <span className="font-semibold text-gray-800 text-[13px] sm:text-sm md:text-base leading-snug">
                {faq.question}
              </span>
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 transition-transform group-open:rotate-180 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>
            <div className="p-3 sm:p-3.5 md:p-4 bg-white border-t border-gray-200">
              <p className="text-gray-700 leading-relaxed text-[13px] sm:text-sm md:text-base">
                {faq.answer}
              </p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

/* ===========================
   ✅ Main Page Component - Fully Optimized
   =========================== */
export default async function CategoryPage({ params, searchParams }) {
  const { coursename } = params;
  const { category, products } = await getCategoryData(coursename);
  const searchTerm = searchParams?.q?.toLowerCase() || "";

  // ✅ Filter products based on search term
  const filteredProducts = products.filter(
    (p) =>
      p.title?.toLowerCase().includes(searchTerm) ||
      p.sapExamCode?.toLowerCase().includes(searchTerm),
  );

  // ✅ Price formatter with thousand grouping
  const formatPrice = (value, symbol = "₹") => {
    const num = Number((value || "").toString().replace(/[,\s]/g, ""));
    if (!Number.isFinite(num)) return "NA";
    return `${symbol}${num.toLocaleString("en-IN")}`;
  };

  // ✅ Sort products alphabetically by exam code
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const codeA = (a.sapExamCode || "").toLowerCase();
    const codeB = (b.sapExamCode || "").toLowerCase();
    return codeA.localeCompare(codeB);
  });

  return (
    <div className="min-h-screen pt-[72px] md:pt-20 pb-5 sm:pb-6 md:pb-8 bg-gray-50">
      {/* Breadcrumbs - Compact */}
      <div className="max-w-6xl mx-auto px-3.5 sm:px-4 md:px-6 lg:px-8 mb-2.5 sm:mb-3 md:mb-4">
        <Breadcrumbs />
      </div>

      <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-4 md:px-6 lg:px-8">
        {/* ✅ Category Info - Tighter Spacing */}
        {category && (
          <div className="mb-4 sm:mb-5 md:mb-6 shadow-md rounded-xl border border-gray-200 p-3.5 sm:p-4 md:p-5 bg-white">
            <h1 className="text-[19px] sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-2.5 md:mb-3 leading-tight">
              {category.name.toUpperCase()} Exam Dumps [{new Date().getFullYear()}]
            </h1>
            {category.description && (
              <div
  className="prose prose-sm sm:prose-base max-w-full text-gray-700 [&>*]:mb-1.5 [&>*]:sm:mb-2 [&>*:last-child]:mb-0 [&>p]:text-[15px] [&>p]:md:text-base [&>p]:leading-relaxed [&>*]:max-w-full [&>*]:overflow-hidden [&>*]:break-words"
  dangerouslySetInnerHTML={{ __html: plainSpaces(category.description) }}
/>
            )}
          </div>
        )}

        {/* ✅ No category fallback - Tighter */}
        {!category && (
          <div className="mb-4 sm:mb-5 md:mb-6 shadow-md rounded-xl border border-gray-200 p-3.5 sm:p-4 md:p-5 bg-white">
            <h1 className="text-[19px] sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-2.5 leading-tight">
              {coursename.toUpperCase()} Exam Dumps [2025]
            </h1>
            <p className="text-gray-700 text-[13px] sm:text-sm md:text-base leading-relaxed">
              Explore verified {coursename.toUpperCase()} exam dumps and
              practice tests.
            </p>
          </div>
        )}

        {/* Result count and search */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between md:mb-5">
          <p className="text-sm font-medium text-gray-600">
            {sortedProducts.length} exam{sortedProducts.length !== 1 ? "s" : ""}
            {searchTerm && ` for "${searchTerm}"`}
          </p>

          <form
            method="get"
            role="search"
            className="flex h-12 w-full items-center overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-[#0f3a45] focus-within:ring-2 focus-within:ring-[#0f3a45]/20 sm:w-[340px]"
          >
            <input
              type="search"
              name="q"
              defaultValue={searchTerm}
              aria-label="Search exam code or name"
              placeholder="Search exam code or name"
              className="h-full min-w-0 flex-1 bg-transparent px-4 text-base focus:outline-none placeholder:text-gray-500 md:text-sm"
            />
            <button
              type="submit"
              className="flex h-full w-12 shrink-0 items-center justify-center text-[#0f3a45] hover:bg-gray-50"
              aria-label="Search"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* ✅ Products List - Responsive */}
        {sortedProducts.length > 0 ? (
          <>
            <ProductsList products={sortedProducts} coursename={coursename} />

            {/* ✅ Bottom Category Description - Compact */}
            {category && category.descriptionBelow && (
              <div className="my-4 sm:my-5 md:my-6 shadow-md rounded-xl border border-gray-200 p-3 sm:p-4 md:p-5 bg-white">
                <div
                  className="prose prose-sm sm:prose-base max-w-full text-gray-700 [&>*]:mb-1.5 [&>*]:sm:mb-2 [&>*:last-child]:mb-0 [&>p]:text-[15px] [&>p]:md:text-base [&>p]:leading-relaxed [&>*]:max-w-full [&>*]:overflow-hidden [&>*]:break-words"
                  dangerouslySetInnerHTML={{
                    __html: plainSpaces(category.descriptionBelow),
                  }}
                />
              </div>
            )}

            {/* ✅ FAQ Section */}
            {category && category.faqs && category.faqs.length > 0 && (
              <FAQSection faqs={category.faqs} />
            )}
          </>
        ) : (
          <div className="text-center py-10 sm:py-12 md:py-14 bg-white rounded-xl shadow-md border border-gray-200 px-4">
            <div className="max-w-md mx-auto">
              <svg
                className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-gray-600 text-base sm:text-lg md:text-xl font-semibold mb-1.5 sm:mb-2">
                {searchTerm
                  ? `No products found for "${searchTerm}"`
                  : "No products available"}
              </p>
              <p className="text-gray-400 text-xs sm:text-sm md:text-base">
                {searchTerm
                  ? "Try a different search term"
                  : "Please check back later or try a different category"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
