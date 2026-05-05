"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { motion } from "framer-motion";

type CommonProps = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  className?: string;
  wrapperClassName?: string;
  children: React.ReactNode;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-50";

const variants: Record<NonNullable<CommonProps["variant"]>, string> = {
  primary:
    "bg-[#a020f0] text-white shadow-[0_10px_30px_-12px_rgba(160,32,240,0.65)] hover:shadow-[0_0_40px_-5px_rgba(160,32,240,0.7)] hover:bg-[#b04cff]",
  secondary:
    "bg-white/5 text-white ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20",
  ghost: "bg-transparent text-white/80 hover:text-white hover:bg-white/5",
};

const sizes: Record<NonNullable<CommonProps["size"]>, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm md:text-base",
};

export const Button = forwardRef<
  HTMLAnchorElement,
  CommonProps & { href: string; target?: string; rel?: string }
>(function Button(
  { variant = "primary", size = "md", className, wrapperClassName, children, ...props },
  ref,
) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cx("group relative inline-block", wrapperClassName)}
    >
      {variant === "primary" && (
        <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#a020f0] to-[#b04cff] opacity-0 blur transition duration-500 group-hover:opacity-70 pointer-events-none"></div>
      )}
      <Link
        ref={ref}
        className={cx(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </Link>
    </motion.div>
  );
});
