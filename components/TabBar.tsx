"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "首页", icon: <path d="m4 11 8-7 8 7v9h-5.5v-6h-5v6H4v-9Z" /> },
  { href: "/works", label: "精选", icon: <path d="M4 5h7v14H4zM14 5h6v6h-6zM14 14h6v5h-6z" /> },
  { href: "/scan", label: "拍照", icon: <path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4V8Zm8 8.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z" /> },
  { href: "/map", label: "地图", icon: <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" /> },
  { href: "/search", label: "搜索", icon: <path d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" /> },
];

export default function TabBar() {
  const path = usePathname();
  // Work pages and route stops have their own way on and back.
  if (path.startsWith("/object/") || /^\/tour\/[^/]+\/./.test(path)) return null;
  return (
    <nav className="tabbar">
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
