"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Loader from "./loader";

const Navigate = ({ route }: { route: string }) => {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    if (!route) return;

    setNavigating(true);
    router.replace(route);
  }, [route, router]);

  return navigating ? (
    <div className="flex min-h-screen-dvh items-center justify-center">
      <Loader />
    </div>
  ) : null;
};

export default Navigate;
