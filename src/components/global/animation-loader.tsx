"use client";
import Lottie from "lottie-react";
import noDataAnimation from "@/constants/no-data-animation.json";
import { cn } from "@/lib/utils";

const AnimationLoader = ({className}: {className?: string}) => {

  return (
    <div className={cn("flex items-center justify-center")}>
      <Lottie animationData={noDataAnimation} loop={true} className={className} />
    </div>
  );
};

export default AnimationLoader;
