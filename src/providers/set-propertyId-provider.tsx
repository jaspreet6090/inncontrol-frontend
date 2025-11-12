"use client";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useEffect } from "react";

export default function SetPropertyIdProvider({ children, propertyId }: { children: React.ReactNode, propertyId: string | null }) {

    useEffect(() => {
        if (propertyId) {
            usePropertyIdStore.getState().setPropertyId(propertyId);
        }
        // usePropertyIdStore.getState().clearPropertyId();
    }, [propertyId]);

    return (
        <>
            {children}
        </>
    );
}