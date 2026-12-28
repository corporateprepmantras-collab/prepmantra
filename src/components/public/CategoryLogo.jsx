"use client";

import { useEffect, useRef, useState } from "react";

// Shows the category logo, or its first letters if the picture can't load.
export default function CategoryLogo({ src, name, eager }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(!src);

  // The picture may already have failed before React was ready to listen.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0f3a45] text-sm font-bold uppercase text-white"
      >
        {String(name || "").trim().slice(0, 3)}
      </span>
    );
  }

  return (
    <img
      ref={ref}
      src={src}
      alt=""
      width={140}
      height={56}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className="max-h-14 w-auto max-w-full object-contain"
    />
  );
}
