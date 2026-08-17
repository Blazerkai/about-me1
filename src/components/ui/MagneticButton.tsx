"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useUIStore, type CursorVariant } from "@/lib/store";
import { twMerge } from "tailwind-merge";

type Props = {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  cursor?: CursorVariant;
  cursorLabel?: string;
  strength?: number;
  as?: "button" | "a";
};

export default function MagneticButton({
  children,
  className,
  onClick,
  href,
  cursor = "link",
  cursorLabel,
  strength = 0.4,
  as = "button",
}: Props) {
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const setCursor = useUIStore((s) => s.setCursor);

  function onMouseMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    gsap.to(el, {
      x: relX * strength,
      y: relY * strength,
      duration: 0.5,
      ease: "power3.out",
    });
  }

  function onMouseEnter() {
    setCursor(cursor, cursorLabel);
  }

  function onMouseLeave() {
    const el = ref.current;
    setCursor("default");
    if (el) gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  }

  const sharedClassName = twMerge("inline-block will-change-transform", className);

  if (as === "a") {
    return (
      <a
        ref={ref}
        href={href}
        className={sharedClassName}
        onMouseMove={onMouseMove}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      className={sharedClassName}
      onMouseMove={onMouseMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
