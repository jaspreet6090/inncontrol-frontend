"use client";
import { cn } from "@/lib/utils";
import { homeNavLinks, navLinks } from "@/constants/config";
import { LuPanelRightOpen, LuPanelRightClose } from "react-icons/lu";
import { Button } from "../ui/button";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logout from "./logout";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

export default function Aside() {
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname();
  const { propertyId } = usePropertyIdStore();
  const filteredNavLinks = propertyId ? navLinks.map((link) => ({ ...link, href: `/properties/${propertyId}${link.href}` })) : homeNavLinks;
  return (
    <aside
      className={cn(
        "  min-h-[calc(var(--screen-dvh)-var(--header-height))] border-r sticky top-[var(--header-height)] hidden  transition-all  duration-300 ease-in-out bg-background  lg:flex flex-col  ",
        isOpen ? "w-48 " : "w-20 "
      )}
    >
      <div className="flex-1 p-2">
        <div className="flex justify-end">
          <Button
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
            variant={"ghost"}
            size={"icon"}
            className="[&>svg]:size-6!"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <LuPanelRightClose /> : <LuPanelRightOpen />}
          </Button>
        </div>
        <div aria-label="Sidebar" className="mt-4 grid grid-cols-1 gap-4">
          {filteredNavLinks.map((link) => (
            <Button
              asChild
              key={link.href}
              size={"lg"}
              className="[&>svg]:size-6!"
              variant={pathname.includes(link.href)  ? "default" : "outline"}
            >
              <Link
                href={link.href}
                className={cn(
                  "flex items-center gap-4",
                  isOpen ? "justify-start" : "justify-center"
                )}
              >
                {link.icon}
                {isOpen && <span>{link.label}</span>}
              </Link>
            </Button>
          ))}
        </div>
      </div>
      <div className="  border-t ">
        <Logout className="h-12" open={isOpen} varient={1} />
      </div>
    </aside>
  );
}
