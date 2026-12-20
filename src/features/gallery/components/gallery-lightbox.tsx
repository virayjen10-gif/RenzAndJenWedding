"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

import type { GalleryPhoto } from "@/features/gallery/config/gallery.config";
import { GalleryImage } from "./gallery-image";
import styles from "./gallery.module.css";

interface GalleryLightboxProps {
  photos: GalleryPhoto[];
  initialIndex: number;
  onClose: () => void;
}

export function GalleryLightbox({ photos, initialIndex, onClose }: GalleryLightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflowY;
    const previousBodyOverflow = body.style.overflowY;

    root.style.overflowY = "hidden";
    body.style.overflowY = "hidden";
    dialog.showModal();
    closeRef.current?.focus();

    return () => {
      dialog.close();
      root.style.overflowY = previousRootOverflow;
      body.style.overflowY = previousBodyOverflow;
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  function navigate(direction: number) {
    setIndex((current) => (current + direction + photos.length) % photos.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      navigate(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStart.current = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end || event.touches.length > 0) return;

    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)) {
      navigate(dx < 0 ? 1 : -1);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.lightbox}
      aria-label="Wedding photo viewer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={closeRef}
        type="button"
        className={`${styles.lightboxControl} ${styles.closeControl}`}
        aria-label="Close photo viewer"
        onClick={onClose}
      >
        <X size={27} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <button
        type="button"
        className={`${styles.lightboxControl} ${styles.previousControl}`}
        aria-label="Previous photo"
        disabled={photos.length < 2}
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={26} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <div
        className={styles.lightboxStage}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <div key={photo.src} className={styles.lightboxPhoto}>
          <GalleryImage
            photo={photo}
            sizes="(max-width: 639px) 100vw, 90vw"
            quality={90}
            eager
            className={styles.containedImage}
          />
        </div>
      </div>

      <button
        type="button"
        className={`${styles.lightboxControl} ${styles.nextControl}`}
        aria-label="Next photo"
        disabled={photos.length < 2}
        onClick={() => navigate(1)}
      >
        <ArrowRight size={26} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <p className={styles.photoCount} aria-live="polite" aria-atomic="true">
        {index + 1} / {photos.length}
        <span className="sr-only"> — {photo.alt}</span>
      </p>
    </dialog>
  );
}
