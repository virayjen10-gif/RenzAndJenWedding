import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { weddingConfig } from "@/config/wedding.config";
import { EditorialGallery } from "@/features/gallery/components/editorial-gallery";
import { GalleryImage } from "@/features/gallery/components/gallery-image";
import { galleryHeroPhoto, galleryPhotos } from "@/features/gallery/config/gallery.config";
import styles from "@/features/gallery/components/gallery.module.css";

export const metadata: Metadata = {
  title: "Wedding Gallery | Renz & Jen",
  description: "Revisit the photographs and memories of Renz and Jen, December 10, 2026.",
};

export default function GalleryPage() {
  const { couple, event, ceremony } = weddingConfig;

  return (
    <>
      <SiteHeader currentPage="/gallery" />

      <main className={styles.page}>
        <section aria-labelledby="gallery-title" className={styles.hero}>
          <GalleryImage
            photo={galleryHeroPhoto}
            sizes="100vw"
            className={styles.heroImage}
            eager
            decorative
          />

          <div className={styles.heroContent}>
            <p className={styles.heroDate}>
              <time dateTime={event.dateTime.slice(0, 10)}>{event.dateLabel}</time>
            </p>
            <h1 id="gallery-title" className={styles.heroTitle}>
              {couple.groomFirstName} &amp; {couple.brideFirstName}
              <span className={styles.heroSubtitle}>Wedding Gallery</span>
            </h1>
          </div>
        </section>

        <dl className={styles.details} aria-label="Wedding information">
          <div>
            <dt className={styles.detailTitle}>THE COUPLE</dt>
            <dd className={styles.detailValue}>
              {couple.groomFullName} &amp; {couple.brideFullName}
            </dd>
          </div>
          <div>
            <dt className={styles.detailTitle}>THE DATE</dt>
            <dd className={styles.detailValue}>
              <time dateTime={event.dateTime.slice(0, 10)}>{event.dateLabel}</time>
            </dd>
          </div>
          <div>
            <dt className={styles.detailTitle}>THE VENUE</dt>
            <dd className={styles.detailValue}>
              {ceremony.venue}
              <br />
              Silang, Cavite
            </dd>
          </div>
        </dl>

        <EditorialGallery photos={galleryPhotos} />
      </main>

      <SiteFooter />
    </>
  );
}
