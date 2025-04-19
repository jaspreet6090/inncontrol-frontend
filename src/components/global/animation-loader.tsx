"use client";
import Lottie from "lottie-react";
import noDataAnimation from "@/constants/no-data-animation.json";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const AnimationLoader = ({className}: {className?: string}) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  },[])

  if (!isClient) return null; 

  return (
    <div className={cn("flex items-center justify-center")}>
      <Lottie animationData={noDataAnimation} loop={true} className={className} />
    </div>
  );
};

export default AnimationLoader;
