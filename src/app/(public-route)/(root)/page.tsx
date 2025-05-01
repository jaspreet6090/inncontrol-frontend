"use client";
import Loader from "@/components/global/loader";
import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import Link from "next/link";

export default function Page() {
  const currentUser = useGetCurrentUser();

  if (currentUser.isLoading)
    return (
      <div className="flex h-[50vh]  justify-center items-center ">
        <Loader />
      </div>
    );

  return (
    <div className="flex h-[50vh]  justify-center items-center ">
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">
          {currentUser.data
            ? "You are already logged in"
            : "You are not logged in"}
        </h2>
        <Button asChild>
          <Link href={`${currentUser.data ? "/dashboard" : "/sign-in"}`}>
            {currentUser.data ? "Go to Dashboard" : "Sign In"}
          </Link>
        </Button>
      </div>
    </div>
  );
}
