"use client";
import dynamic from "next/dynamic";
import noDataAnimation from "@/constants/no-data-animation.json";
import { cn } from "@/lib/utils";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

const AnimationLoader = ({ className }: { className?: string }) => {
  return (
    <div className={cn("flex items-center justify-center")}>
      <Lottie animationData={noDataAnimation} loop className={className} />
    </div>
  );
};

export default AnimationLoader;
