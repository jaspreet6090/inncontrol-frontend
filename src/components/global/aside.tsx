"use client";
import { cn } from "@/lib/utils";
import { navLinks } from "../../../constants/config";
import { LuPanelRightOpen, LuPanelRightClose, LuLogOut } from "react-icons/lu";
import { Button } from "../ui/button";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logout from "./logout";

export default function Aside() {
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname();
 


  return (
    <aside
      className={cn(
        "  min-h-[calc(var(--screen-dvh)-var(--header-height))] border-r sticky top-[var(--header-height)] hidden  transition-all  duration-300 ease-in-out bg-background p-2 lg:grid grid-rows-[1fr_auto] lg:row-[span_999] ",
        isOpen ? "w-48" : "w-20"
      )}
    >
      <div>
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
        {navLinks.map((link) => (
          <Button
            asChild
            key={link.href}
            size={"lg"}
            className="[&>svg]:size-6!"
            variant={pathname.includes(link.href) ? "default" : "outline"}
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
       <div   className=" py-2 border-t px-3">
                        <Logout/>
                        </div>
    </aside>
  );
}
