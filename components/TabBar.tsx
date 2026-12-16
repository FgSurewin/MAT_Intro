"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "今天", icon: <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.5 6.5 8 8M16 16l1.5 1.5M17.5 6.5 16 8M8 16l-1.5 1.5M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /> },
  { href: "/works", label: "精选", icon: <path d="M4 5h7v14H4zM14 5h6v6h-6zM14 14h6v5h-6z" /> },
  { href: "/map", label: "地图", icon: <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" /> },
  { href: "/search", label: "搜索", icon: <path d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" /> },
];

export default function TabBar() {
  const path = usePathname();
  if (path.startsWith("/object/")) return null; // the work page has its own action bar
  return (
    <nav className={`tabbar ${path === "/" ? "clear" : ""}`}>
      <div className="tabbar-inner">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} className={`tab ${active ? "active" : ""}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                {t.icon}
              </svg>
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
