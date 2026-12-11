import type { IconName } from "@/components/ui/Icon";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

export const navItems: NavItem[] = [
  { href: "/", label: "داشبورد", icon: "home" },
  { href: "/contacts", label: "فهرست مخاطبین", icon: "users" },
  { href: "/contacts/new", label: "افزودن مخاطب", icon: "userPlus" },
  { href: "/search", label: "جست‌وجو", icon: "search" },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/contacts") {
    return (
      pathname === "/contacts" ||
      (pathname.startsWith("/contacts/") &&
        !pathname.startsWith("/contacts/new"))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
