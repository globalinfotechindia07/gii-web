"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Live Typewriter Heading: types character-by-character at a readable pace when scrolled into view.
 */
export function TypewriterHeading({
  text = "",
  highlight = "",
  highlightClassName = "text-brand-red",
  className = "",
  as: Tag = "h2",
  speed = 55,
  immediate = false,
  cursorClassName = "bg-brand-red",
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.25 });
  const shouldStart = immediate || inView;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldStart) {
      if (count === 0) return;
      const resetTimer = setTimeout(() => setCount(0), 0);
      return () => clearTimeout(resetTimer);
    }
    if (count >= text.length) return;
    const timer = setTimeout(() => {
      setCount((c) => c + 1);
    }, speed);
    return () => clearTimeout(timer);
  }, [shouldStart, count, text.length, speed]);

  const typed = text.slice(0, count);
  const done = count >= text.length;

  let content = typed;
  if (highlight) {
    const idx = text.indexOf(highlight);
    if (idx !== -1) {
      const before = typed.slice(0, idx);
      const mid = typed.slice(idx, idx + highlight.length);
      const after = typed.slice(idx + highlight.length);
      content = (
        <>
          {before}
          {mid && <span className={highlightClassName}>{mid}</span>}
          {after}
        </>
      );
    }
  }

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {content}
        {!done && (
          <span
            className={`ml-1 inline-block h-[0.85em] w-[3px] animate-pulse align-middle ${cursorClassName}`}
          />
        )}
      </span>
    </Tag>
  );
}

/**
 * Word-by-word animated text reveal on scroll.
 */
export function WordReveal({ text = "", className = "", delay = 0.12 }) {
  const words = String(text).split(/\s+/).filter(Boolean);

  return (
    <motion.p
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.2 }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: 0.028,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          variants={{
            hidden: { opacity: 0, y: 12, filter: "blur(3px)" },
            show: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { duration: 0.35, ease: EASE },
            },
          }}
          className="inline-block"
        >
          {word}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </motion.p>
  );
}

export function ScrollReveal({
  children,
  className = "",
  direction = "up",
  delay = 0,
  duration = 0.7,
}) {
  const offsets = {
    up: { y: 48, x: 0, scale: 0.96 },
    down: { y: -48, x: 0, scale: 0.96 },
    left: { x: 56, y: 0, scale: 0.96 },
    right: { x: -56, y: 0, scale: 0.96 },
    scale: { x: 0, y: 28, scale: 0.88 },
  };
  const initialOffset = offsets[direction] || offsets.up;

  return (
    <motion.div
      initial={{ opacity: 0, filter: "blur(8px)", ...initialOffset }}
      whileInView={{ opacity: 1, filter: "blur(0px)", x: 0, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className = "", stagger = 0.11 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.08 }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      style={{ perspective: 1200 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const CARD_ORIGINS = [
  { x: -110, y: 80, rotate: -5, scale: 0.82 },
  { x: 0, y: 120, rotate: 2, scale: 0.78 },
  { x: 110, y: 80, rotate: 5, scale: 0.82 },
];

/**
 * Cards fly in from different screen positions and lock into their grid slot.
 */
export function StaggerItem({ children, className = "", index = 0 }) {
  const origin = CARD_ORIGINS[index % CARD_ORIGINS.length];

  return (
    <motion.div
      variants={{
        hidden: {
          opacity: 0,
          x: origin.x,
          y: origin.y,
          rotate: origin.rotate,
          scale: origin.scale,
          rotateX: 14,
        },
        show: {
          opacity: 1,
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          rotateX: 0,
          transition: {
            type: "spring",
            stiffness: 115,
            damping: 16,
            mass: 0.9,
          },
        },
      }}
      whileHover={{ y: -6, scale: 1.015, transition: { duration: 0.2, ease: "easeOut" } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
