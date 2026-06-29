"use client";

/**
 * Reusable Framer Motion animation wrappers.
 * Import these instead of using motion.* directly so animations
 * are consistent across the app and easy to tweak in one place.
 */

import { motion, type Variants, type HTMLMotionProps } from "framer-motion";

// ── Shared variants ────────────────────────────────────────────────────────────

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: "easeOut" },
  }),
};

export const fadeIn: Variants = {
  hidden:  { opacity: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    transition: { duration: 0.4, delay: i * 0.06 },
  }),
};

export const scaleIn: Variants = {
  hidden:  { opacity: 0, scale: 0.92 },
  visible: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, delay: i * 0.06, ease: "easeOut" },
  }),
};

export const slideRight: Variants = {
  hidden:  { opacity: 0, x: -24 },
  visible: (i = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, delay: i * 0.07, ease: "easeOut" },
  }),
};

// ── FadeUp — most common entrance animation ────────────────────────────────────
interface MotionDivProps extends HTMLMotionProps<"div"> {
  delay?: number;
}

export function FadeUp({ delay = 0, children, className, ...rest }: MotionDivProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      custom={delay}
      variants={fadeUp}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

// ── Stagger container — wraps children that animate in sequence ───────────────
interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function Stagger({ children, className, staggerDelay = 0.08 }: StaggerProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay } },
      }}
    >
      {children}
    </motion.div>
  );
}

// ── StaggerItem — child of Stagger ───────────────────────────────────────────
export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={fadeUp}>
      {children}
    </motion.div>
  );
}

// ── ScaleIn — for cards that pop in ─────────────────────────────────────────
export function ScaleIn({ delay = 0, children, className, ...rest }: MotionDivProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-30px" }}
      custom={delay}
      variants={scaleIn}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

// ── PageTransition — wraps dashboard page content ────────────────────────────
export function PageTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── AnimatedCard — card with hover lift + tap scale ───────────────────────────
export function AnimatedCard({
  children,
  className,
  delay = 0,
  ...rest
}: MotionDivProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-20px" }}
      custom={delay}
      variants={scaleIn}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

// ── NumberCounter — animates a number counting up ────────────────────────────
import { useInView, useMotionValue, useSpring } from "framer-motion";
import { useRef, useEffect } from "react";

export function NumberCounter({
  target,
  duration = 1.5,
  className,
}: {
  target: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionVal = useMotionValue(0);
  const spring    = useSpring(motionVal, { duration: duration * 1000, bounce: 0 });
  const isInView  = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) motionVal.set(target);
  }, [isInView, motionVal, target]);

  useEffect(() => {
    return spring.on("change", (v) => {
      if (ref.current) ref.current.textContent = Math.round(v).toLocaleString();
    });
  }, [spring]);

  return <span ref={ref} className={className}>0</span>;
}
