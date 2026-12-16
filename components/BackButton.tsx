"use client";
import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return (
    <button
      className="back"
      aria-label="返回"
      style={{ border: 0 }}
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
    >
      ‹
    </button>
  );
}
