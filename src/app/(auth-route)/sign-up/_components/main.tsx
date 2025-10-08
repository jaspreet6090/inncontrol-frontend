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
import { useEffect, useState } from "react";
import { Eye, EyeClosed } from "lucide-react";
import { PhoneInput } from "@/components/ui/phone-input";
import useFetchConfig from "@/hooks/fetch-config";
import ReactSelect from "@/components/ui/react-select";

export default function Main() {
  const { data, isLoading } = useFetchConfig();
  const currencyOptions = data?.currencies ? Object.keys(data.currencies) : [];
  const store = useAuthStore();
  const signUp = useSignUp();
  const [show, setShow] = useState({
    password: false,
    confirmpassword: false
  });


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
                signUp.mutate({
                  ...store.signup,
                  phoneNumber: store.signup.phoneNumber.slice(1),
                });
              }
            }}
          >
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  type="name"
                  disabled={signUp.isPending}
                  placeholder="Enter your name here..."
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
                  required
                  type="email"
                  disabled={signUp.isPending}
                  placeholder="Enter your email here..."
                  value={store.signup.email}
                  onChange={(e) =>
                    store.setSignup({ ...store.signup, email: e.target.value })
                  }
                />
              </div>
              {/* Phone Number */}
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <PhoneInput
                  id="phone"
                  required
                  defaultCountry="IN"
                  disabled={signUp.isPending}
                  placeholder="Enter your phone number here..."
                  value={store.signup.phoneNumber}
                  onChange={(e) =>
                    store.setSignup({ ...store.signup, phoneNumber: e })
                  }
                />
              </div>
              {/* Currency Selection */}
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="currency">Preferred Currency</Label>
                <ReactSelect
                isClearable={false}

                  id="currency"
                  options={currencyOptions.map((code) => ({
                    value: code,
                    label: `${data?.currencies[code].name} (${data?.currencies[code].symbol})`,
                  }))}
                  value={store.signup.currency ? {
                    value: store.signup.currency,
                    label: currencyOptions.find(code => code === store.signup.currency) ? `${data?.currencies[store.signup.currency].name} (${data?.currencies[store.signup.currency].symbol})` : store.signup.currency,
                  } : undefined}
                  onChange={(value) => {
                    if (value && "value" in value) {
                      console.log(value.value);
                      store.setSignup({
                        ...store.signup,
                        currency: value.value,
                      });
                    }
                  }

                  }
                  isLoading={isLoading}
                  isDisabled={signUp.isPending || isLoading}
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    required
                    type={show.password ? "text" : "password"}
                    disabled={signUp.isPending}
                    placeholder="Enter your password here..."
                    className="pr-10"
                    value={store.signup.password}
                    onChange={(e) =>
                      store.setSignup({
                        ...store.signup,
                        password: e.target.value,
                      })
                    }
                  />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShow({ ...show, password: !show.password })}>{show.password ? <Eye /> : <EyeClosed />}</Button>
                </div>
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="confirmpassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmpassword"
                    required
                    type={show.confirmpassword ? "text" : "password"}
                    value={store.signup.confirmpassword}
                    disabled={signUp.isPending}
                    placeholder="Confirm your password here..."
                    className="pr-10"
                    onChange={(e) =>
                      store.setSignup({
                        ...store.signup,
                        confirmpassword: e.target.value,
                      })
                    }
                  />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShow({ ...show, confirmpassword: !show.confirmpassword })}>{show.confirmpassword ? <Eye /> : <EyeClosed />}</Button>
                </div>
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
