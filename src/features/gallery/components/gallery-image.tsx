"use client";

import Image from "next/image";
import { useState } from "react";

import type { GalleryPhoto } from "@/features/gallery/config/gallery.config";
import styles from "./gallery.module.css";

interface GalleryImageProps {
  photo: GalleryPhoto;
  sizes: string;
  className?: string;
  eager?: boolean;
  quality?: number;
  decorative?: boolean;
}

export function GalleryImage({
  photo,
  sizes,
  className,
  eager = false,
  quality = 85,
  decorative = false,
}: GalleryImageProps) {
  const [status, setStatus] = useState<"optimized" | "original" | "unavailable">("optimized");

  if (status === "unavailable") {
    return decorative ? null : (
      <span className={styles.imageFallback} role="img" aria-label={`${photo.alt} (unavailable)`}>
        Photo unavailable
      </span>
    );
  }

  return (
    <Image
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      fill
      sizes={sizes}
      quality={quality}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      unoptimized={status === "original"}
      onError={() => setStatus((current) => current === "optimized" ? "original" : "unavailable")}
      className={className}
      draggable={false}
    />
  );
}
