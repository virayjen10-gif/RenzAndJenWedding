import Link from "next/link";

import { navigationHref, navigationItems } from "@/config/navigation.config";

export function DesktopNavigation({ currentPage }: { currentPage?: string }) {
  return (
    <nav
      aria-label="Main navigation"
      className="hidden items-center gap-4 lg:flex xl:gap-6"
    >
      {navigationItems.map((item) => (
        <Link
          key={item.href}
          href={navigationHref(item.href, currentPage)}
          aria-current={item.href === currentPage ? "page" : undefined}
          className="
            whitespace-nowrap
            text-xs
            font-medium
            uppercase
            tracking-[0.14em]
            text-white/85
            transition-colors
            hover:text-[var(--color-soft-gold)]
            aria-[current=page]:text-[var(--color-soft-gold)]
            xl:text-sm
          "
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
