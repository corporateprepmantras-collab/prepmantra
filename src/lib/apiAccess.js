// Decides which requests need a signed-in admin. The middleware runs this
// before anything else, so a new API route is protected by default.

// Things customers do. Everything else that changes data is for admins.
// Entries ending in "/" also cover everything below them.
const CUSTOMER_WRITES = [
  "/api/auth/",
  "/api/signin",
  "/api/signup/",
  "/api/forgot-password/",
  "/api/logout",
  "/api/contact",
  "/api/reviews",
  "/api/results/save",
  "/api/coupons/validate",
  "/api/payments/",
  // These check the signed-in user or a secret themselves.
  "/api/order",
  "/api/user/",
  "/api/revalidate",
  "/api/cron/",
];

// Private data that only the admin panel reads.
const ADMIN_READS = [
  "/api/admin/",
  "/api/contact",
  "/api/coupons",
  "/api/coupons/",
  "/api/redirects",
  "/api/student/profile/",
  "/api/test-email",
  "/api/test-order-email",
];

const matches = (path, list) =>
  list.some((entry) =>
    entry.endsWith("/") ? path.startsWith(entry) : path === entry,
  );

function normalize(pathname) {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // Malformed address: keep it as it is, so it matches no exception.
  }
  path = path.toLowerCase().replace(/\/{2,}/g, "/");
  return path.length > 1 ? path.replace(/\/$/, "") : path;
}

export function requiresAdmin(method, pathname) {
  const path = normalize(pathname);

  if (method === "GET" || method === "HEAD") return matches(path, ADMIN_READS);
  if (method === "OPTIONS") return false;

  // Editing or deleting a contact message, review and so on is admin work.
  if (path === "/api/contact" || path === "/api/reviews") {
    return method !== "POST";
  }
  return !matches(path, CUSTOMER_WRITES);
}
