"use client";
import { useParams } from "next/navigation";
import AsideMenu from "./_components/aside-bed";
import useGetBedInfo from "./_hooks/use-get-bed-info";
import { useState } from "react";
import CheckAuthUsingPhoneNumber from "./_components/check-auth";

export default function Layout({ children }: { children: React.ReactNode }) {
    const bedId = useParams().bedId as string;
    const propertyId = useParams().propertyId as string;
    const { data: publicBedInfo, isLoading } = useGetBedInfo(bedId)
    const [isVerified, setIsVerified] = useState(false);
    return (
        !isLoading && !isVerified ? <CheckAuthUsingPhoneNumber userPhoneNumber={publicBedInfo?.tenant?.phoneNumber ?? ""} setIsVerified={setIsVerified} /> :
            <section className="relative  md:flex p-4 items-start ">
                {
                    publicBedInfo && <AsideMenu propertyId={propertyId} />}
                <main className="flex-1">
                    {children}
                </main>
            </section>
    );
}



