"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useAuthStore } from "@/app/(auth-route)/_hooks/auth-store";
import { useSignUp } from "../../_hooks/use-sign-up";
import { useEffect } from "react";

export default function Main() {
  const store = useAuthStore();
  const signUp = useSignUp();


  useEffect(() => {
    // Reset the signup state when the component mounts
    store.resetSignup();

  }
    , []);

  return (
    <main className="flex min-h-[calc(var(--screen-dvh)-var(--header-height))] items-center justify-center p-4">
      <Card className="w-full max-w-sm lg:max-w-md ">
        <CardHeader>
          <CardTitle className="text-2xl lg:text-3xl">Sign Up</CardTitle>
          <CardDescription>Sign up to create an account</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (signUp.isPending) return;
              if (store.signup) {
                signUp.mutate(store.signup);
              }
            }}
          >
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  type="name"
                  value={store.signup.name}
                  onChange={(e) =>
                    store.setSignup({ ...store.signup, name: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={store.signup.email}
                  onChange={(e) =>
                    store.setSignup({ ...store.signup, email: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={store.signup.password}
                  onChange={(e) =>
                    store.setSignup({
                      ...store.signup,
                      password: e.target.value,
                    })
                  }
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Confirm Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={store.signup.confirmpassword}
                  onChange={(e) =>
                    store.setSignup({
                      ...store.signup,
                      confirmpassword: e.target.value,
                    })
                  }
                />
              </div>
              <Button type="submit">Sign Up</Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-8">
          <div className="">
            <span className="text-sm">
              Already have an account?{" "}
              <Link
                className="underline text-blue-600  dark:text-blue-400"
                href="/sign-in"
              >
                Sign In
              </Link>
            </span>
          </div>
        </CardFooter>
      </Card>
    </main>
  );
}
