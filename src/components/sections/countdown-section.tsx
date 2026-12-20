import Link from "next/link";

import { SectionContainer } from "@/components/shared/section-container";
import { SectionHeading } from "@/components/shared/section-heading";
import { weddingConfig } from "@/config/wedding.config";

export function CountdownSection() {
  return (
    <section
      id="countdown"
      className="
        bg-[var(--color-deep-green)]
        scroll-mt-16
        py-16
        text-[var(--color-warm-white)]
        sm:py-20
      "
    >
      <SectionContainer>
        <SectionHeading
          eyebrow={weddingConfig.event.dateLabel}
          title={'The Day We Said "I Do"'}
          description="One beautiful day, a lifetime of memories."
          light
        />

        <div className="mt-9 text-center sm:mt-10">
          <p
            className="
              font-[family-name:var(--font-script)]
              text-5xl
              leading-tight
              text-[var(--color-soft-gold)]
              sm:text-6xl
            "
          >
            Captured Forever
          </p>

          <Link
            href="/gallery"
            className="
              group
              mt-4
              inline-flex
              min-h-11
              items-center
              justify-center
              gap-2.5
              text-xs
              font-medium
              uppercase
              tracking-[0.18em]
              text-[var(--color-antique-gold)]
              transition-colors
              hover:text-[var(--color-soft-gold)]
              sm:text-sm
            "
          >
            <span className="underline decoration-current/60 underline-offset-8">
              Explore Our Wedding Gallery
            </span>
            <span
              aria-hidden="true"
              className="text-lg leading-none motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </SectionContainer>
    </section>
  );
}
