import { useState } from "react";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "../../ui/sheet";
import Logout from "../logout";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverTrigger,
} from "../../ui/popover";
import Image from "next/image";
import { LuChevronDown, LuMenu } from "react-icons/lu";
import { cn } from "@/lib/utils";
import { usePropertyIdStore } from "@/hooks/use-propertyId";


export default function RootHeaderComponent({ currentUser, view, navLinks }: { currentUser: TUser, view: "small" | "large" | "none", navLinks: { label: string, href: string, icon: React.ReactNode }[] }) {
    const [popoverOpen, setPopoverOpen] = useState(false);
    const pathname = usePathname();
    const propertyId = usePropertyIdStore((s) => s.propertyId);
    return (
        <>

            {!currentUser && view !== "small" && (
                <Button asChild>
                    <Link href="/sign-in">Sign In</Link>
                </Button>
            )}

            {currentUser && view !== "small" && (
                <Popover open={popoverOpen} onOpenChange={(e) => setPopoverOpen(e)}>
                    <PopoverTrigger asChild>
                        <Button
                            size="sm"
                            variant="link"
                            className=" justify-between gap-1 pr-0 lg:flex hover:no-underline "
                        >
                            <Image
                                src={currentUser.profileImgUrl || "/avatar.png"}
                                alt=""
                                width={28}
                                height={28}
                                className="size-7 rounded-full object-cover object-center"
                            />

                            <p className="text-sm  w-[10ch] truncate">
                                {currentUser.name
                                    ? currentUser.name
                                    : currentUser.email}
                            </p>
                            <LuChevronDown
                                className={`size-4 duration-300 ${popoverOpen && "rotate-180"}`}
                            />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="grid w-44 grid-cols-1    " align="end">
                        <PopoverClose asChild >
                            <Link
                                href={propertyId ? `/properties/${propertyId}/settings` : `/dashboard`}
                                className="flex gap-2 items-center border-b pb-2 "
                            >
                                <Image
                                    src={currentUser.profileImgUrl || "/avatar.png"}
                                    alt=""
                                    width={28}
                                    height={28}
                                    className="size-7 rounded-full object-cover object-center"
                                />
                                <p className="text-sm break-all w-[30ch]">
                                    {currentUser.name
                                        ? currentUser.name
                                        : currentUser.email}
                                </p>
                            </Link>
                        </PopoverClose>
                        <PopoverClose asChild >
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
                            {currentUser ? (
                                <>
                                    <SheetClose asChild>
                                        <Link
                                            href={`settings`}
                                            className="flex items-center gap-2"
                                        >
                                            <div className="size-10 rounded-full relative block border">
                                                <Image
                                                    src={
                                                        currentUser.profileImgUrl
                                                            ? currentUser.profileImgUrl
                                                            : "/avatar.png"
                                                    }
                                                    alt="avatar"
                                                    fill
                                                    className=" object-cover rounded-full "
                                                />
                                            </div>
                                            <p>
                                                {currentUser.name
                                                    ? currentUser.name
                                                    : currentUser.email}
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


        </>
    );
}