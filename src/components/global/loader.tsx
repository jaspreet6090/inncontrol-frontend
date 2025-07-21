import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function Loader({
  parentClassName,
}: {
  parentClassName?: string;
}) {
  return (
    <div className={cn("flex justify-center items-center min-h-screen", parentClassName)}>
      <Loader2 className="animate-spin h-8 w-8" />
    </div>
  );
}
