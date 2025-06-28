import { cn } from "@/lib/utils";
import { LuLoaderCircle } from "react-icons/lu";

export default function Loader({
  parentClassName = "",
}: {
  parentClassName?: string;
}) {
  return (
    <div
      className={
        (cn("flex justify-center items-center h-screen"), parentClassName)
      }
    >
      <LuLoaderCircle className="animate-spin h-8 w-8" />
    </div>
  );
}
