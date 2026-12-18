// Adapted from the shadcn/ui New York registry (MIT).
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      role="status"
      aria-label="Loading"
      className={twMerge(clsx("animate-pulse rounded-md bg-accent", className))}
      {...props}
    />
  );
}
