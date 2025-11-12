"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { ChevronRight } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";

export default function PropertyBreadcrumb() {
    const pathname = usePathname();
    const propertyId = usePropertyIdStore((s) => s.propertyId);

    // Split pathname into parts: ["", "properties", "123", "property-stats"]
    const parts = pathname.split("/").filter(Boolean);

    // Build breadcrumb links step-by-step
    const crumbs = parts.map((part, index) => {
        const href = "/" + parts.slice(0, index + 1).join("/");
        let label = part;

        // Map route parts to readable names
        if (part === "properties") label = "Properties";
        else if (part === propertyId) label = `#${propertyId}`;
        else if (part === "property-stats") label = "Stats";

        return { href, label };
    });

    return (
        <nav className="flex items-center text-sm text-muted-foreground ">
            {crumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.href}>
                    <Link
                        href={crumb.href}
                        className={`hover:text-foreground transition ${idx === crumbs.length - 1 ? "font-medium text-foreground" : ""
                            } ${idx < crumbs.length - 1
                                ? "hidden sm:inline" // hide middle crumbs on small screens
                                : "inline"
                            }`}
                    >
                        <Badge variant={pathname === crumb.href ? "default" : "secondary"} className="truncate max-w-[6rem] inline-block align-middle capitalize ">
                            {crumb.label}
                        </Badge>
                    </Link>

                    {idx < crumbs.length - 1 && (
                        <ChevronRight className="mx-2 h-4 w-4 hidden sm:inline" />
                    )}
                </React.Fragment>
            ))}
        </nav>
    );
}
