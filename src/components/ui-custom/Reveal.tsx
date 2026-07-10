"use client";
import { motion, type Variants } from "framer-motion";
import { type ReactNode } from "react";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const slideInRight: Variants = {
  hidden: { opacity: 0, x: 30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const variantsMap = { fadeUp, fadeIn, scaleIn, slideInLeft, slideInRight };

type AnimationVariant = keyof typeof variantsMap;

export function Reveal({
  children,
  delay = 0,
  className,
  variant = "fadeUp",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  variant?: AnimationVariant;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay }}
      variants={variantsMap[variant]}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className,
  stagger = 0.08,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={fadeUp} className={className}>
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  const isCenter = align === "center";
  return (
    <Reveal className={`max-w-2xl mb-12 ${isCenter ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p
          className={`text-xs uppercase tracking-[0.22em] text-brand-glow font-medium mb-3 ${isCenter ? "text-brand/80" : ""}`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`text-3xl sm:text-4xl ${isCenter ? "sm:text-5xl text-4xl" : ""} font-extrabold text-foreground ${isCenter ? "leading-tight" : ""}`}
      >
        {title}
      </h2>
      {isCenter && (
        <div className="mt-4 h-1 w-24 mx-auto rounded-full bg-gradient-to-r from-brand to-brand-violet opacity-30" />
      )}
      {description && (
        <p
          className={`mt-5 text-muted-foreground text-base sm:text-lg ${isCenter ? "mx-auto max-w-xl text-lg" : ""}`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
