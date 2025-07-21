"use client";

import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { AddPropertySheet } from "./_components/add-property-sheet";
import { Button } from "@/components/ui/button";
import { LucidePlusCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    name: "All Properties",
    href: "/properties",
  },
  {
    name: "Property Stats",
    href: "/properties/property-stats",
  },
  {
    name: "Beds QR",
    href: "/properties/beds-qr",
  },
]
export default function PropertiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentUser = useGetCurrentUser();

  return (
    <main className=" container pb-16 pt-8">
      <div className="bg-background shadow border p-4 lg:p-8 rounded-lg">
        <h2>Properties</h2>

        <div className="mt-4 ">
          {currentUser.data?.propertyId ? (
            <div className="flex flex-wrap justify-between  items-center gap-4 border px-4  py-2  rounded-lg">
              <p className=" font-semibold">
                You have added a property, View it now
              </p>
              <Button asChild>
                <Link
                  href={`/properties/${currentUser.data?.propertyId}`}
                  className="block"
                >
                  View Property
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap justify-between items-center gap-4 border px-4  py-2  rounded-lg">
              <p className=" font-semibold">
                You have not added any properties, Add one now
              </p>
              <AddPropertySheet>
                <Button>
                  <LucidePlusCircle />
                  Add Property
                </Button>
              </AddPropertySheet>
            </div>
          )}
        </div>
      </div>

      <div className=" gap-4 border p-2 bg-background  rounded-lg flex items-center flex-wrap mt-4">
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
