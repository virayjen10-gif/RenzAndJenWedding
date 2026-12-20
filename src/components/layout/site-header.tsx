import Link from "next/link";

import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { WeddingLogo } from "@/components/shared/wedding-logo";
import { navigationHref } from "@/config/navigation.config";

interface SiteHeaderProps {
  currentPage?: string;
}

export function SiteHeader({ currentPage }: SiteHeaderProps) {
  return (
    <header
      className="
        fixed
        left-0
        right-0
        top-0
        z-50
        border-b
        border-white/10
        bg-[var(--color-deep-green)]/90
        backdrop-blur-md
      "
    >
      <div
        className="
          mx-auto
          flex
          h-16
          w-full
          max-w-7xl
          items-center
          justify-between
          px-4
          sm:px-6
          lg:px-8
        "
      >
        <Link
          href={navigationHref("#home", currentPage)}
          aria-label="Return to the top of the wedding website"
          className="
            font-[family-name:var(--font-serif)]
            text-xl
            font-semibold
            tracking-[0.12em]
            text-[var(--color-soft-gold)]
          "
        >
          <WeddingLogo className="h-12 w-14" sizes="56px" />
        </Link>

        <DesktopNavigation currentPage={currentPage} />
        <MobileNavigation currentPage={currentPage} />
      </div>
    </header>
  );
}
