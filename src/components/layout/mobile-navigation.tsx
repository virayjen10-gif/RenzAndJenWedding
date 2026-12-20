"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { navigationHref, navigationItems } from "@/config/navigation.config";

export function MobileNavigation({ currentPage }: { currentPage?: string }) {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        className="
          flex
          min-h-11
          min-w-11
          items-center
          justify-center
          rounded-full
          border
          border-white/20
          text-white
          transition
          hover:border-[var(--color-soft-gold)]
          hover:text-[var(--color-soft-gold)]
        "
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {isOpen ? (
        <div
          className="
            absolute
            left-4
            right-4
            top-20
            max-h-[calc(100dvh-6rem)]
            overflow-y-auto
            rounded-sm
            border
            border-white/10
            bg-[var(--color-deep-green)]
            p-5
            shadow-2xl
          "
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={navigationHref(item.href, currentPage)}
                aria-current={item.href === currentPage ? "page" : undefined}
                onClick={closeMenu}
                className="
                  border-b
                  border-white/10
                  py-4
                  text-sm
                  font-medium
                  uppercase
                  tracking-[0.2em]
                  text-white/85
                  last:border-b-0
                  hover:text-[var(--color-soft-gold)]
                  aria-[current=page]:text-[var(--color-soft-gold)]
                "
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
