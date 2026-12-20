import { SectionContainer } from "@/components/shared/section-container";
import { SectionHeading } from "@/components/shared/section-heading";

export function RsvpSection() {
  return (
    <section
      id="rsvp"
      className="
        scroll-mt-16
        bg-[var(--color-warm-white)]
        py-20
        sm:py-28
      "
    >
      <SectionContainer>
        <SectionHeading
          title="RSVP CLOSED"
          description="Thank you for celebrating with us. Our wedding day has passed, and we are truly grateful for your love, prayers, and presence."
        />

        <div className="mt-8 text-center">
          <p className="text-sm text-[var(--color-charcoal)]/70">With love,</p>
          <p className="mt-2 font-[family-name:var(--font-script)] text-4xl text-[var(--color-dark-olive)]">
            Renz &amp; Jen
          </p>
        </div>
      </SectionContainer>
    </section>
  );
}
