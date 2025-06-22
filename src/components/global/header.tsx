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
import { LuChevronDown, LuMenu, LuMoon, LuSun } from "react-icons/lu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { usePathname } from "next/navigation";
import { navLinks } from "@/constants/config";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import Logout from "./logout";
import Notifications from "../notifications";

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
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { theme, setTheme } = useTheme();
  const currentUser = useGetCurrentUser();
  const pathname = usePathname();

  useEffect(() => {
    setIsClient(true);
  }, []);

  console.log(currentUser.data);

  useEffect(() => {
    const handleResize = () => {
      setView(window.innerWidth < 1024 ? "small" : "large");
    };

    handleResize(); // set initial view
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!isClient) return null;

  return (
    <header
      className={cn(
        " sticky top-0 z-50 w-full  bg-background  backdrop-blur-2xl border-b"
      )}
    >
      <div
        className={cn(
          "h-header flex items-center ",
          fullView ? "container" : "px-4 sm:px-6 lg:px-8"
        )}
      >
        <Link href={"/"} className="shrink-0 mr-auto ">
          <Image
            src="/logo.png"
            alt="logo"
            width={100}
            priority
            height={100}
            className="w-32 h-8 dark:invert"
          />
        </Link>

        <div className="flex items-center gap-1 lg:gap-4">
          {isClient && (
            <Popover>
              <PopoverTrigger asChild>
                <Button size="icon" variant="ghost">
                  {theme === "light" && <LuSun className="size-6" />}
                  {theme === "dark" && <LuMoon className="size-6" />}
                  {theme === "system" && (
                    <MdImportantDevices className="size-6" />
                  )}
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

          {isClient && !currentUser.isLoading && currentUser.data && (
            <Notifications />
          )}

          {!currentUser.data && view !== "small" && (
            <Button asChild>
              <Link href="/sign-in">Sign In</Link>
            </Button>
          )}

          {currentUser.data && view !== "small" && (
            <Popover open={popoverOpen} onOpenChange={(e) => setPopoverOpen(e)}>
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  variant="link"
                  className=" justify-between gap-1 pr-0 lg:flex hover:no-underline "
                >
                  <Image
                    src={currentUser.data.profileImgUrl || "/avatar.png"}
                    alt=""
                    width={28}
                    height={28}
                    className="size-7 rounded-full object-cover object-center"
                  />

                  <p className="text-sm ">
                    {currentUser.data.name
                      ? currentUser.data.name
                      : currentUser.data.email}
                  </p>
                  <LuChevronDown
                    className={`size-4 duration-300 ${popoverOpen && "rotate-180"}`}
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="grid w-44 grid-cols-1    " align="end">
                <Link
                  href={`/profile`}
                  className="flex gap-2 items-center border-b pb-2 "
                >
                  <Image
                    src={currentUser.data.profileImgUrl || "/avatar.png"}
                    alt=""
                    width={28}
                    height={28}
                    className="size-7 rounded-full object-cover object-center"
                  />
                  <p className="text-sm break-all">
                    {currentUser.data.name
                      ? currentUser.data.name
                      : currentUser.data.email}
                  </p>
                </Link>
                <PopoverClose asChild className="mt-2">
                  <Logout className="h-10" />
                </PopoverClose>
              </PopoverContent>
            </Popover>
          )}

          {view == "small" && (
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost">
                  <LuMenu className="size-6" />
                </Button>
              </SheetTrigger>
              <SheetContent className="grid w-full max-w-56 grid-rows-[auto_auto_1fr_auto] gap-0 p-2 data-[state=closed]:duration-200 data-[state=open]:duration-200 sm:max-w-56 transition-all duration-300 opacity-0 data-[state=open]:opacity-100 translate-y-2 data-[state=open]:translate-y-0 ">
                <SheetTitle className="mt-4">
                  <Image
                    src="/logo.png"
                    alt="logo"
                    width={100}
                    priority
                    height={100}
                    className="w-32 h-8 dark:invert"
                  />
                </SheetTitle>
                <div
                  aria-label="Sidebar"
                  className=" grid grid-cols-1 gap-4 mt-6"
                >
                  {currentUser.data ? (
                    <>
                      <SheetClose asChild>
                        <Link
                          href={`/profile`}
                          className="flex items-center gap-2"
                        >
                          <div className="size-10 rounded-full relative block border">
                            <Image
                              src={
                                currentUser.data.profileImgUrl
                                  ? currentUser.data.profileImgUrl
                                  : "/avatar.png"
                              }
                              alt="avatar"
                              fill
                              className=" object-cover rounded-full "
                            />
                          </div>
                          <p>
                            {currentUser.data.name
                              ? currentUser.data.name
                              : currentUser.data.email}
                          </p>
                        </Link>
                      </SheetClose>
                      {navLinks.map((link) => (
                        <SheetClose asChild key={link.href}>
                          <Button
                            asChild
                            size={"lg"}
                            className="[&>svg]:size-6!"
                            variant={
                              pathname.includes(link.href)
                                ? "default"
                                : "outline"
                            }
                          >
                            <Link
                              href={link.href}
                              className={cn("flex items-center gap-4")}
                            >
                              {link.icon}
                              <span>{link.label}</span>
                            </Link>
                          </Button>
                        </SheetClose>
                      ))}
                      <SheetClose asChild className="border-t">
                        <Logout />
                      </SheetClose>
                    </>
                  ) : (
                    <Button asChild>
                      <Link href="/sign-in">Sign In</Link>
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}
