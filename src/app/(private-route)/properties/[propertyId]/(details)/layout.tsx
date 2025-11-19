// File: /components/PropertiesLayout.tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

const tabs = [
  { name: "Property Details", href: "/" },        // maps to base /properties/[propertyId]/
  { name: "Property Stats", href: "/property-stats" },
];

export default function PropertiesLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const propertyId = usePropertyIdStore((s) => s.propertyId);

  // Avoid building invalid links if no propertyId
  const base = propertyId ? `/properties/${propertyId}` : "";

  return (
    <main className="container pb-16 pt-8">
      {
        [`${base}`, `${base}/property-stats`].includes(pathname) ? <div className="gap-4 border p-2 bg-background rounded-lg sm:w-1/2 grid grid-cols-2 mt-4">
          {tabs.map(({ name, href }) => {
            const fullHref = `${base}${href}`;

            // Active logic:
            // - details (href === "/") active when on base or base + "/"
            // - stats active when pathname exactly equals base + "/property-stats"
            let active = false;
            if (href === "/") {
              active = pathname === base || pathname === `${base}/`;
            } else {
              active = pathname === `${base}${href}`;
            }

            return (
              <Button
                key={name}
                title={name}
                asChild
                variant={active ? "default" : "ghost"}
                className="text-base h-12 flex-1"
                disabled={!propertyId}
              >
                {propertyId ? (
                  <Link href={fullHref}>{name}</Link>
                ) : (
                  <span className="opacity-50 cursor-not-allowed">{name}</span>
                )}
              </Button>
            );
          })}
        </div> : null
      }

      {children}
    </main>
  );
}
