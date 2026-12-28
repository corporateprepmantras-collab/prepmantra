import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connectMongoDB } from "@/lib/mongo";
import Product from "@/models/productListSchema";
import ProductCategory from "@/models/productCategorySchema";

// Admin edits appear on category pages after about this many seconds.
const CACHE_SECONDS = 60;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const loadCategoryData = unstable_cache(
  async (routeKey) => {
    await connectMongoDB();

    const exact = new RegExp(`^${escapeRegex(routeKey)}$`, "i");
    const category = await ProductCategory.findOne({
      $or: [{ slug: exact }, { name: exact }],
    })
      .select(
        "name slug description descriptionBelow image metaTitle metaKeywords metaDescription faqs",
      )
      .lean();

    // Without a category record, "a-b" in the URL matches "A B" or "A-B".
    const label = category?.name?.trim();
    const pattern = label
      ? escapeRegex(label)
      : routeKey.split("-").map(escapeRegex).join("(?:\\s+|-)");

    // Only the fields the exam table shows, only for this category.
    const products = await Product.find({
      status: { $ne: "inactive" },
      category: new RegExp(`^\\s*${pattern}\\s*$`, "i"),
    })
      .select(
        "title slug sapExamCode showWpConnect dumpsPriceInr dumpsPriceUsd dumpsMrpInr",
      )
      .lean();

    // Plain JSON, so ObjectIds become strings before caching.
    return JSON.parse(JSON.stringify({ category: category || null, products }));
  },
  ["category-page-data"],
  { revalidate: CACHE_SECONDS, tags: ["category-pages"] },
);

// cache() shares one result between generateMetadata and the page itself.
export const getCategoryData = cache(async (coursename) => {
  try {
    return await loadCategoryData(coursename.toLowerCase());
  } catch (err) {
    // Errors are thrown past the cache, so a failure is never stored.
    console.error("Category data failed:", err.message);
    return { category: null, products: [] };
  }
});
