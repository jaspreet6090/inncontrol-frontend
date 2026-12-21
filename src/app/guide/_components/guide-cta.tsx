"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { cn } from "@/lib/utils";

/** Sign-up / sign-in buttons for visitors, or a dashboard link for owners who are already signed in. */
export default function GuideCta({ className }: { className?: string }) {
  const currentUser = useGetCurrentUser();

  if (currentUser.data) {
    return (
      <div className={cn("flex flex-wrap gap-3", className)}>
        <Button asChild size="lg">
          <Link href="/dashboard">
            Go to your dashboard <LuArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <Button asChild size="lg">
        <Link href="/sign-up">
          Create your account <LuArrowRight />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/sign-in">Sign in</Link>
      </Button>
    </div>
  );
}
