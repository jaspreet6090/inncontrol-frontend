"use client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [

  {
    name: "Property Stats",
    href: "/properties/property-stats",
  },
  {
    name: "All Properties",
    href: "/properties",
  },
]
export default function PropertiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <main className=" container pb-16 pt-8">

      <div className=" gap-4 border p-2 bg-background  rounded-lg sm:w-1/2 grid grid-cols-2 mt-4">
        {tabs.map(({ name, href }) => (
          <Button
            key={name}
            title={name}
            asChild
            variant={pathname === href ? "default" : "ghost"}
            className="text-base h-12 flex-1"
          >
            <Link href={href}>{name}</Link>
          </Button>
        ))}
      </div>

      {children}
    </main>
  );
}
