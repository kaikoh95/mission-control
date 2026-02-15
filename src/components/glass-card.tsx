"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  onClick?: () => void;
  hover?: boolean;
}

export function GlassCard({
  children,
  className,
  delay = 0,
  onClick,
  hover = false,
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      onClick={onClick}
      className={cn(
        "glass-card p-5",
        hover &&
          "cursor-pointer hover:bg-white/[0.05] hover:border-white/[0.1] transition-all duration-200",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse bg-white/[0.06] rounded-lg",
        className
      )}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-white/20 mb-4">{icon}</div>}
      <h3 className="text-sm font-medium text-white/40 mb-1">{title}</h3>
      {description && (
        <p className="text-xs text-white/25">{description}</p>
      )}
    </div>
  );
}

export function StatusDot({
  status,
}: {
  status: "up" | "down" | "warning";
}) {
  return <span className={`status-dot ${status}`} />;
}

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "destructive" | "outline";
}) {
  const variants = {
    default: "bg-blue-500/20 text-blue-400",
    success: "bg-green-500/20 text-green-400",
    warning: "bg-yellow-500/20 text-yellow-400",
    destructive: "bg-red-500/20 text-red-400",
    outline: "border border-white/10 text-white/50",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium",
        variants[variant]
      )}
    >
      {children}
    </span>
  );
}
