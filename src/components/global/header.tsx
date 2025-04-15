"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MdImportantDevices, MdDone } from "react-icons/md";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "../ui/popover";
import { useTheme } from "next-themes";
import { Button } from "../ui/button";
import { LuMenu, LuMoon, LuSun } from "react-icons/lu";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import { useCurrentUser } from "@/hooks/use-get-current-user";

const themes = [
  {
    label: "Light",
    icon: <LuSun />,
  },
  {
    label: "Dark",
    icon: <LuMoon />,
  },
  {
    label: "System",
    icon: <MdImportantDevices />,
  },
];
export default function Header({ fullView = true }: { fullView?: boolean }) {
  const [view, setView] = useState<"small" | "large" | "none">("none");
  const [isClient, setIsClient] = useState(false);
  const { theme, setTheme } = useTheme();
  const currentUser = useCurrentUser();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    window.addEventListener("resize", () => {
      if (window.innerWidth < 1024) {
        setView("small");
      } else {
        setView("large");
      }
    });
  }, [view]);

  return (
    <header
      className={cn(
        " sticky top-0 z-50 w-full py-1 bg-background  backdrop-blur border-b"
      )}
    >
      <div
        className={cn(
          "h-header flex items-center ",
          fullView ? "container" : "px-4 sm:px-6 lg:px-8"
        )}
      >
        <Link href={"/sign-in"} className="shrink-0 mr-auto ">
          <Image
            src="/logo.jpg"
            alt="logo"
            width={100}
            height={100}
            className="w-32 h-12 invert dark:invert-0"
          />
        </Link>

<div className="flex items-center gap-4">
        {isClient && (
          <Popover>
            <PopoverTrigger asChild>
              <Button size="icon" variant="ghost" >
                {theme === "light" && <LuSun  className="size-6"/>}
                {theme === "dark" && <LuMoon  className="size-6"/>}
                {theme === "system" && <MdImportantDevices  className="size-6"/>}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="grid w-44 grid-cols-1 gap-1 p-2 "
              align="end"
            >
              {themes.map(({ label, icon }) => (
                <PopoverClose key={label} asChild>
                  <Button
                    className="flex w-full items-center justify-start gap-2 rounded text-sm font-normal "
                    size="sm"
                    variant="ghost"
                    onClick={() => setTheme(label.toLowerCase())}
                  >
                    {icon}
                    <span className="mr-auto">{label}</span>
                    {label.toLowerCase() === theme && <MdDone />}
                  </Button>
                </PopoverClose>
              ))}
            </PopoverContent>
          </Popover>
        )}

        {
           !currentUser.data && view !== "small" && (
                <Button asChild>
                    <Link href="/sign-in">Sign In</Link>
                </Button>
            )
        }

        {
            currentUser.data && view !== "small" && (
              <p>
                {currentUser.data.name ? currentUser.data.name : currentUser.data.email}
              </p>
            )
        }

        {
            view == "small" && (
                <Sheet>
                    <SheetTrigger asChild>
                        <Button size="icon" variant="ghost" >
                           <LuMenu className="size-6"/>
                        </Button>
                    </SheetTrigger>
                    <SheetContent className="grid w-full max-w-56 grid-rows-[auto_auto_1fr_auto] gap-0 p-0 data-[state=closed]:duration-200 data-[state=open]:duration-200 sm:max-w-56">
                      Routes will be Render her
                    </SheetContent>
                </Sheet>
            )
        }
        </div>
      </div>
    </header>
  );
}
