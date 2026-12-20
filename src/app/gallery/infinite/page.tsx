import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import InfiniteGallery from "@/features/gallery/components/infinite-gallery";
import { interactiveGalleryPhotos } from "@/features/gallery/config/gallery.config";

export const metadata: Metadata = {
  title: "Interactive Gallery | Renz & Jen",
  description: "Explore Renz and Jen's photographs in the interactive gallery.",
};

export default function InfiniteGalleryPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--color-warm-white)]">
      <Link
        href="/gallery"
        className="absolute left-4 top-4 z-50 flex min-h-11 items-center gap-2 border border-[var(--color-antique-gold)]/40 bg-[var(--color-warm-white)]/90 px-4 py-3 text-sm text-[var(--color-dark-olive)] backdrop-blur transition hover:bg-[var(--color-dark-olive)] hover:text-white sm:left-8 sm:top-8"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Gallery
      </Link>

      <div className="pointer-events-none absolute inset-x-0 top-20 z-40 text-center sm:top-8">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-dark-olive)]">
          Renz &amp; Jen
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-[var(--color-dark-olive)] sm:text-4xl">
          Interactive Gallery
        </h1>
      </div>

      <div className="h-screen w-full">
        <InfiniteGallery
          images={interactiveGalleryPhotos}
          density={5}
          imageWidth={220}
          imageHeight={280}
          rounded={2}
          dragSpeed={20}
          driftAmount={12}
          friction={10}
          backgroundColor="#F8F5EE"
        />
      </div>

      <p className="pointer-events-none absolute bottom-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap bg-[var(--color-warm-white)]/90 px-4 py-2 text-xs tracking-wide text-[var(--color-charcoal)] backdrop-blur">
        Drag to explore · Scroll to zoom
      </p>
    </main>
  );
}
