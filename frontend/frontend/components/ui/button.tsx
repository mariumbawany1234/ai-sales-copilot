import type { ComponentProps } from "react";

const variants = {
  default: "bg-indigo-500 text-white hover:bg-indigo-400",
  outline: "border border-zinc-700 hover:bg-zinc-800",
};

type Props = ComponentProps<"button"> & { variant?: keyof typeof variants };

export function Button({ variant = "default", className = "", ...props }: Props) {
  return (
    <button
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
