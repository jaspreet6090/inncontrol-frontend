"use client";
import useGetPublicMessMenu from "../_hooks/use-get-public-mess-menu";

export default function Main({ propertyId }: { propertyId: string }) {

    useGetPublicMessMenu(propertyId);
    return (
        <div>Publiuc</div>
    );
}