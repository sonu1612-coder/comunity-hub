"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Compass, MessageSquare, User, Users } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Communities", mobileLabel: "Community", icon: Compass },
  { href: "/chat", label: "Global & Channel Chat", mobileLabel: "Chats", icon: MessageSquare },
  { href: "/connect", label: "Connections", mobileLabel: "Connect", icon: Users },
  { href: "/bot", label: "My AI Bot", mobileLabel: "AI Bot", icon: Bot },
  { href: "/profile", label: "Profile", mobileLabel: "Profile", icon: User },
];

export function DesktopWorkspaceNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href ||
          (item.href === "/dashboard" && pathname.startsWith("/communities"));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-xs transition-all ${
              active
                ? "border border-slate-200 bg-white font-semibold text-blue-600 shadow-xs"
                : "font-medium text-slate-600 hover:bg-white/60 hover:text-slate-900"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-slate-200 bg-white/95 px-2 backdrop-blur-md md:hidden">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href === "/dashboard" && pathname.startsWith("/communities"));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-[54px] flex-col items-center gap-0.5 py-1 ${
              active
                ? "font-semibold text-blue-600"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px]">{item.mobileLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
