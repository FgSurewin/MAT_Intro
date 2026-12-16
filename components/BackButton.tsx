"use client";
import { useRouter } from "next/navigation";

// Stays on screen while the page scrolls: the work page has no tab bar, so this is the way out.
export default function BackButton() {
  const router = useRouter();
  const back = () => {
    const from = window.location.pathname;
    if (window.history.length <= 1) return router.push("/");
    window.history.back();
    // Nothing to go back to (or only this same page, after a reload): go home instead of doing nothing.
    setTimeout(() => {
      if (window.location.pathname === from) router.push("/");
    }, 600);
  };
  return (
    <button className="back" aria-label="返回" onClick={back}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m15 5-7 7 7 7" />
      </svg>
    </button>
  );
}
