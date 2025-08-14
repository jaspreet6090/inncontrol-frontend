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
import { useSignIn } from "../../_hooks/use-sign-in";
import { useAuthStore } from "@/app/(auth-route)/_hooks/auth-store";
import { useState } from "react";
import { Eye, EyeClosed } from "lucide-react";

export default function Main() {
  const SignIn = useSignIn();
  const { signin, setSignin } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  return (
    <main className="flex  min-h-[calc(var(--screen-dvh)-var(--header-height))] items-center justify-center p-4">
      <Card className="w-full max-w-sm lg:max-w-md ">
        <CardHeader>
          <CardTitle className="text-2xl lg:text-3xl">Sign In</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (SignIn.isPending) return;
              if (signin) {
                SignIn.mutate(signin);
              }

            }}
          >
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  disabled={SignIn.isPending}
                  placeholder="Enter your email here..."
                  value={signin.email}
                  onChange={(e) =>
                    setSignin({ ...signin, email: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    disabled={SignIn.isPending}
                    placeholder="Enter your password here..."
                    type={showPassword ? "text" : "password"}
                    value={signin.password}
                    className="pr-10"
                    onChange={(e) =>
                      setSignin({ ...signin, password: e.target.value })
                    }
                  />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <Eye /> : <EyeClosed />}</Button>

                </div>
              </div>

              <span className="text-sm">
                <Link
                  className="underline text-blue-600  dark:text-blue-400"
                  href="/forgot-password"
                >
                  Forgot Password
                </Link>
              </span>
            </div>
            <Button className="w-full mt-4" type="submit">
              Sign In
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-8">
          <div className="">
            <span className="text-sm">
              Don&apos;t have an account?{" "}
              <Link
                className="underline text-blue-600  dark:text-blue-400"
                href="/sign-up"
              >
                Sign Up
              </Link>
            </span>
          </div>
        </CardFooter>
      </Card>
    </main>
  );
}
