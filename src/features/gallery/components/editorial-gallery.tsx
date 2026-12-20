"use client";

import { useState, type CSSProperties } from "react";

import type { GalleryPhoto } from "@/features/gallery/config/gallery.config";
import { GalleryImage } from "./gallery-image";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./gallery.module.css";

interface EditorialGalleryProps {
  photos: GalleryPhoto[];
}

export function EditorialGallery({ photos }: EditorialGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Vary column widths while keeping the photographs at their natural aspect
  // ratios. Account for differing numbers of vertical gaps so that all
  // three columns are equally tall at every desktop width.
  const indexedPhotos = photos.map((photo, index) => ({ photo, index }));
  const firstEnd = Math.round(photos.length * 0.4);
  const secondEnd = Math.round(photos.length * 0.73);
  const columns = [
    indexedPhotos.slice(0, firstEnd),
    indexedPhotos.slice(firstEnd, secondEnd),
    indexedPhotos.slice(secondEnd),
  ].filter((column) => column.length > 0);

  const weights = columns.map((column) => (
    1 / column.reduce((height, { photo }) => height + photo.height / photo.width, 0)
  ));
  const totalWeight = weights.reduce((total, weight) => total + weight, 0);
  const weightedVerticalGaps = columns.reduce(
    (total, column, index) => total + (column.length - 1) * weights[index],
    0,
  );
  const columnWidths = weights.map((weight, index) => {
    const fraction = weight / totalWeight;
    const gapCorrection = fraction * (weightedVerticalGaps - (columns.length - 1))
      - (columns[index].length - 1) * weight;

    return {
      fraction,
      track: `minmax(0, calc(${fraction * 100}% + (${gapCorrection}) * var(--photo-gap)))`,
    };
  });

  return (
    <section aria-label="Wedding photographs" className={styles.album}>
      <div
        className={styles.masonry}
        style={{ "--album-columns": columnWidths.map((width) => width.track).join(" ") } as CSSProperties}
      >
        {columns.map((column, columnIndex) => {
          const widthFraction = columnWidths[columnIndex].fraction;
          const desktopSizes = `${Math.ceil(widthFraction * 100)}vw, ${Math.ceil(widthFraction * 1440)}px`;

          return (
            <div key={column[0].photo.src} className={styles.masonryColumn}>
              {column.map(({ photo, index }) => (
                <button
                  type="button"
                  key={photo.src}
                  className={styles.photograph}
                  style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                  aria-label={`View photo: ${photo.alt}`}
                  aria-haspopup="dialog"
                  onClick={() => setSelectedIndex(index)}
                >
                  <GalleryImage
                    photo={photo}
                    sizes={`(max-width: 1023px) 48vw, (max-width: 1440px) ${desktopSizes}`}
                    className={styles.albumImage}
                  />
                </button>
              ))}
            </div>
          );
        })}
      </div>

      {selectedIndex !== null && (
        <GalleryLightbox
          photos={photos}
          initialIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </section>
  );
}
