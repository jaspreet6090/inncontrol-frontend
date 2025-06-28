import { cn } from "@/lib/utils";

export default function ErrorMessage({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return <p className={cn("text-red-500 text-xs mt-1.5", className)}>{message}</p>;
}
