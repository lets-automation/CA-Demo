import { motion, type HTMLMotionProps } from "framer-motion";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
  },
};

/**
 * Wrap page content. Direct children rendered via <FadeItem> animate in a
 * staggered fade-up on mount. Used by every page for a premium entrance.
 */
export function FadeUp({ className, children, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function FadeItem({ className, children, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={item} className={className} {...props}>
      {children}
    </motion.div>
  );
}
