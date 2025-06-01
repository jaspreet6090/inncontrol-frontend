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
import {
  useSendForgotOtp,
  useSetNewPassword,
} from "../../_hooks/use-forgot-password";
import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function Main() {
  const [step, setStep] = useState(0);
  const [seePassword, setSeePassword] = useState(false);
  const sendOtp = useSendForgotOtp(setStep);
  const setNewPassword = useSetNewPassword();
  const { forgotPassword, setForgotPassword, otp, setOtpDigit } =
    useAuthStore();

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (/^\d?$/.test(value)) {
      setOtpDigit(index, value);

      // Auto-focus next input if current one has a digit
      if (value && index < inputRefs.current.length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      // Go to previous input if current is empty
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <main className="flex  min-h-[calc(var(--screen-dvh)-var(--header-height))] items-center justify-center p-4">
      <Card className="w-full max-w-sm lg:max-w-md ">
        <CardHeader>
          <CardTitle className="text-2xl lg:text-3xl">
            Forgot Password
          </CardTitle>
          <CardDescription>Set a new password</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0) {
                if (sendOtp.isPending) return;
                if (forgotPassword.email) {
                  sendOtp.mutate(forgotPassword.email);
                }
              } else {
                if (setNewPassword.isPending) return;
                if (forgotPassword) {
                  setNewPassword.mutate({
                    email: forgotPassword.email,
                    otp: otp,
                    newPassword: forgotPassword.newPassword,
                  });
                }
              }
            }}
          >
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  disabled={step === 1}
                  id="email"
                  type="email"
                  value={forgotPassword.email}
                  onChange={(e) =>
                    setForgotPassword({
                      ...forgotPassword,
                      email: e.target.value,
                    })
                  }
                />
              </div>

              {step === 1 && (
                <>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="otp">OTP</Label>
                    <div className="flex justify-center gap-2">
                      {otp.map((digit, i) => (
                        <Input
                          key={i}
                          ref={(el) => {
                            inputRefs.current[i] = el;
                          }}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleChange(i, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, i)}
                          className="w-12 h-12 text-center text-lg border rounded-md focus:outline-none"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="newPassword">New Password</Label>
                    <div className="relative">
                      <Input
                      id="newPassword"
                      type={seePassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={forgotPassword.newPassword}
                      onChange={(e) =>
                        setForgotPassword({
                          ...forgotPassword,
                          newPassword: e.target.value,
                        })
                      }
                    />
                    <Button
                      type="button"
                      variant={"ghost"}
                      className="absolute top-0 right-0"
                      onClick={() => setSeePassword(!seePassword)}
                    >
                      {seePassword ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </Button>
                    </div>
                  </div>
                </>
              )}
              {/* <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={signin.password}
                  onChange={(e) =>
                    setSignin({ ...signin, password: e.target.value })
                  }
                />
              </div> */}
            </div>
            <Button className="w-full mt-4" type="submit">
              {step === 0 ? "Request OTP" : "Set New Password"}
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
