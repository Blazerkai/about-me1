"use client";

import { createElement, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  /** split by "word" or "char" */
  by?: "word" | "char";
  delay?: number;
  start?: string;
  once?: boolean;
};

function Piece({ text, pieceKey }: { text: string; pieceKey: string | number }) {
  return (
    <span
      key={pieceKey}
      className="inline-block overflow-hidden align-top"
      style={{ verticalAlign: "top" }}
      aria-hidden
    >
      <span data-split-piece className="inline-block will-change-transform">
        {text}
      </span>
    </span>
  );
}

export default function SplitText({
  children,
  as = "div",
  className,
  by = "word",
  delay = 0,
  start = "top 85%",
  once = true,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll<HTMLElement>("[data-split-piece]");
      if (reduced) {
        gsap.set(spans, { y: 0, opacity: 1 });
        return;
      }
      gsap.set(spans, { y: "110%" });
      gsap.to(spans, {
        y: "0%",
        duration: 1,
        ease: "power4.out",
        stagger: by === "word" ? 0.06 : 0.018,
        delay,
        scrollTrigger: {
          trigger: el,
          start,
          once,
        },
      });
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const words = children.split(" ");

  let nodes: React.ReactNode[];

  if (by === "word") {
    nodes = words.flatMap((word, i) => {
      const piece = <Piece key={i} pieceKey={i} text={word} />;
      return i < words.length - 1 ? [piece, " "] : [piece];
    });
  } else {
    // Group char-spans inside a nowrap word wrapper so the line can only
    // break between words, never mid-word between two adjacent char boxes.
    nodes = words.flatMap((word, wi) => {
      const chars = word.split("").map((ch, ci) => (
        <Piece key={`${wi}-${ci}`} pieceKey={`${wi}-${ci}`} text={ch} />
      ));
      const wordWrapper = (
        <span key={`w-${wi}`} className="inline-block whitespace-nowrap">
          {chars}
        </span>
      );
      return wi < words.length - 1 ? [wordWrapper, " "] : [wordWrapper];
    });
  }

  // `as` is always a host tag name (never a component), so this ref goes
  // straight to a DOM node like any other JSX ref — safe despite the lint
  // rule not being able to see that through the dynamic `createElement` call.
  // eslint-disable-next-line react-hooks/refs
  return createElement(as, { ref, className, "aria-label": children }, nodes);
}
