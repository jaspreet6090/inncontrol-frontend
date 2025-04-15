"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "../../../stores/auth-store";
import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { useVerifyOtp } from "../_hooks/use-verify-otp";

export default function VerifyOTP() {
  const { otp, setOtpDigit, signup, resetOtp } = useAuthStore();
  const verifyOtp = useVerifyOtp();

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
    <div className="flex items-center justify-center min-h-screen px-4 bg-gray-50">
      <div className="bg-white rounded-2xl p-8 max-w-lg w-full text-center shadow-md">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">
          Verify Your Account
        </h1>
        <p className="text-gray-600 mb-2">
          We’ve sent a one-time password (OTP) to your {signup.email}.
        </p>
        <p className="text-gray-600 mb-4">
          Please enter the code below to verify your account.
        </p>

        <Card className="mb-4">
          <CardContent className="pt-6">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (otp.length === 6) {
                  verifyOtp.mutate({ otp });
                  resetOtp();
                }
              }}
            >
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
                    className="w-12 h-12 text-center text-lg border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ))}
              </div>
              <Button type="submit" className="w-full mb-4">
                Verify OTP
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-sm text-gray-500">
          Didn’t get the email? Check your spam folder or
          <span className="text-blue-600 cursor-pointer ml-1 hover:underline">
            resend OTP
          </span>
          .
        </p>

        <div className="border-t mt-6 pt-4 text-sm text-gray-700">
          <p>
            If you’ve already verified your email, you can go to the Sign In
            page.
          </p>
          <Button variant="outline" className="mt-3">
            Sign In
          </Button>
        </div>
      </div>
    </div>
  );
}
