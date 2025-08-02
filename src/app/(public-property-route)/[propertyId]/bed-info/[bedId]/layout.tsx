"use client";
import { useParams } from "next/navigation";
import AsideMenu from "./_components/aside-bed";
import useGetBedInfo from "./_hooks/use-get-bed-info";

export default function Layout({ children }: { children: React.ReactNode }) {
    const bedId = useParams().bedId as string;
    const { data: publicBedInfo, isLoading } = useGetBedInfo(bedId)
    return (
        <section className="relative  md:flex p-4 items-start ">
            {
                !isLoading && publicBedInfo && <AsideMenu />}
            <main className="flex-1">
                {children}
            </main>
        </section>
    );
}