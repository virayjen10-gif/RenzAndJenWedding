export const navigationItems = [
  {
    label: "Home",
    href: "#home",
  },
  {
    label: "Invitation",
    href: "#invitation",
  },
  {
    label: "Gallery",
    href: "/gallery",
  },
  {
    label: "Entourage",
    href: "#entourage",
  },
  {
    label: "Map",
    href: "#wedding-map",
  },
  {
    label: "Timeline",
    href: "#schedule",
  },
  {
    label: "Attire",
    href: "#dress-code",
  },
  {
    label: "FAQ",
    href: "#faq",
  },
] as const;

export function navigationHref(href: string, currentPage = "/") {
  return currentPage !== "/" && href.startsWith("#") ? `/${href}` : href;
}
