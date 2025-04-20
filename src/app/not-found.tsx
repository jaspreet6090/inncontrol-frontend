"use client";
import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import Link from "next/link";

export default function NotFound() {
    const currentUser = useGetCurrentUser();
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted px-4">
        <div className="text-center max-w-md bg-background shadow-lg rounded-2xl p-8">
          <h1 className="text-6xl font-bold text-red-500 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-foreground mb-2">Page Not Found</h2>
          <p className="text-muted-foreground mb-6">
            Oops! The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
         <Button asChild><Link href={currentUser.data ? "/dashboard" : "/"}>{currentUser.data ? "Go to Dashboard" : "Go to Home"}</Link></Button>
        </div>
      </div>
    );
  }
  