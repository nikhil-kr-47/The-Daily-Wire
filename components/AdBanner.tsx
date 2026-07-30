"use client";

import Image from "next/image";

export default function AdBanner({
  ad,
}: {
  ad: { id: string; imageUrl: string; linkUrl: string; title: string };
}) {
  function trackClick() {
    // sendBeacon doesn't delay or block the outgoing navigation.
    navigator.sendBeacon?.(`/api/ads/${ad.id}/click`);
  }

  return (
    <a
      href={ad.linkUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={trackClick}
      className="block relative w-full aspect-[4/1] md:aspect-[6/1] rounded-md overflow-hidden border border-border bg-border"
    >
      <Image src={ad.imageUrl} alt={ad.title} fill className="object-cover" sizes="100vw" />
      <span className="absolute top-1 right-1.5 text-[10px] uppercase tracking-wide bg-black/50 text-white px-1.5 py-0.5 rounded">
        Ad
      </span>
    </a>
  );
}
