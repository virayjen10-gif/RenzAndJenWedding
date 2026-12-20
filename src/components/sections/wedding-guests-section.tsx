"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

import { SectionContainer } from "@/components/shared/section-container";
import { SectionHeading } from "@/components/shared/section-heading";
import { getPublicGuestList, type PublicGuestList } from "@/features/guests/repositories/public-guests-repository";

type GuestListState =
  | { status: "loading" | "error" }
  | { status: "ready"; list: PublicGuestList | null };

export function WeddingGuestsSection() {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<GuestListState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    void getPublicGuestList().then(
      (list) => { if (active) setState({ status: "ready", list }); },
      () => { if (active) setState({ status: "error" }); },
    );

    return () => { active = false; };
  }, []);

  const list = state.status === "ready" ? state.list : null;
  const count = list?.names.length ?? 0;
  const guestLabel = list?.basis === "attended" ? "Guest" : "Confirmed Guest";

  return (
    <section id="guests" className="scroll-mt-16 py-20 sm:py-28">
      <SectionContainer>
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={reducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: reducedMotion ? 0 : 0.6 }}
        >
          <SectionHeading
            eyebrow="With Love and Gratitude"
            title="Our Beloved Guests"
            description="Thank you for sharing one of the most beautiful moments of our lives."
          />

          <div className="mt-10 sm:mt-14" aria-live="polite" aria-busy={state.status === "loading"}>
            {state.status === "loading" && (
              <p className="text-sm text-[var(--color-charcoal)]/70">Loading our guest list…</p>
            )}
            {state.status === "error" && (
              <p className="text-sm text-[var(--color-charcoal)]/70">Our guest list is temporarily unavailable. Please visit again soon.</p>
            )}
            {state.status === "ready" && count === 0 && (
              <p className="text-sm text-[var(--color-charcoal)]/70">Our guest list is awaiting publication.</p>
            )}
            {list && count > 0 && (
              <>
                <p className="font-[family-name:var(--font-serif)] text-lg font-medium uppercase text-[var(--color-dark-olive)] sm:text-xl">
                  {count} {guestLabel}{count === 1 ? "" : "s"}
                </p>
                <ul className="mx-auto mt-7 grid max-w-lg grid-cols-1 gap-x-4 gap-y-1 font-[family-name:var(--font-sans)] text-sm leading-7 text-[var(--color-charcoal)]/70 min-[380px]:grid-cols-2 sm:mt-9 sm:gap-x-8 sm:text-base">
                  {list.names.map((name) => (
                    <li key={name} className="min-w-0 wrap-break-word">{name}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </motion.div>
      </SectionContainer>
    </section>
  );
}
