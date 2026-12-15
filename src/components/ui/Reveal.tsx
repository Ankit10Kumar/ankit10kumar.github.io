"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

type Tag = "div" | "li" | "article";

/** Fades content up once as it scrolls into view. Honors reduced motion via MotionConfig. */
export function Reveal({
  as = "div",
  delay = 0,
  y = 18,
  children,
  ...rest
}: HTMLMotionProps<"div"> & { as?: Tag; delay?: number; y?: number }) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
