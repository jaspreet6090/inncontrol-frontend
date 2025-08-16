"use client";
import Image from "next/image";
import useGetBedInfo from "../_hooks/use-get-bed-info";
import { Skeleton } from "@/components/ui/skeleton";
import NoData from "@/components/global/no-data";
import PassbookTable from "./passbook";


export default function Main({ bedId, propertyId }: { bedId: string, propertyId: string }) {
    const { data: publicBedInfo, isLoading } = useGetBedInfo(bedId)
    return (
        <main className="container max-w-7xl pb-16  grid grid-cols-1 gap-8">
            {
                isLoading ? <div>
                    {
                        new Array(5).fill(0).map((_, index) => (
                            <Skeleton key={index} className="h-36 rounded mb-8"></Skeleton>
                        ))
                    }
                </div> :
                    publicBedInfo ? <>
                        <h2>Tenant Details</h2>
                        <section className="section-style grid grid-cols-1 gap-8 sm:grid-cols-[auto_1fr] justify-items-center sm:justify-items-normal">
                            <div className="">
                                <Image src={publicBedInfo?.tenant?.profileImgUrl ?? ""} width={1000} height={1000} alt={"Tenant Profile"} className="size-24 sm:size-36 rounded-full shadow border " />
                            </div>
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {
                                    [
                                        {
                                            label: "Tenant Name",
                                            value: publicBedInfo?.tenant?.name ?? "N/A"
                                        },
                                        {
                                            label: "Tenant Phone",
                                            value: publicBedInfo?.tenant?.phoneNumber
                                                ? `${"*".repeat(publicBedInfo.tenant.phoneNumber.length - 4)}${publicBedInfo.tenant.phoneNumber.slice(-4)}`
                                                : "N/A"
                                        },
                                        {
                                            label: "Bed Number",
                                            value: publicBedInfo?.bed?.bedNumber ?? "N/A"
                                        },
                                        {
                                            label: "Room Number",
                                            value: publicBedInfo?.room?.roomNumber ?? "N/A"
                                        },
                                        {
                                            label: "Floor",
                                            value: publicBedInfo?.floor?.floorName ?? "N/A"
                                        },
                                        // {
                                        //     label: "Property",
                                        //     value: publicBedInfo?.property?.name ?? "N/A"
                                        // },
                                        {
                                            label: "Rent Type",
                                            value: publicBedInfo?.room?.rentType ?? "N/A"
                                        },
                                        {
                                            label: "Rent Status",
                                            value: publicBedInfo?.rentStatus ?? "N/A"
                                        },
                                        {
                                            label: "Join Date",
                                            value: new Date(publicBedInfo?.joinDate ?? "").toLocaleDateString() ?? "N/A"
                                        },
                                    ].map((item, index) => (
                                        <div key={index} className="flex flex-col gap-1">
                                            <span className="text-xs sm:text-sm lg:text-base text-gray-500">{item.label}</span>
                                            <span className={`text-sm sm:tex-base  lg:text-xl font-semibold capitalize ${item.value === "N/A" ? "text-red-500" : ""} ${item.label === "Tenant Phone" ? "font-serif" : ""}`}>{item.value}</span>
                                        </div>
                                    ))
                                }

                            </div>
                        </section>


                        <PassbookTable tenantId={publicBedInfo?.tenant?._id ?? ""} propertyId={propertyId} />
                    </> :
                        <>
                            <div className="text-center">
                                <h2 className="text-2xl font-semibold">No Bed Information Found</h2>
                                <p className="text-gray-500">Please check the bed ID or contact support.</p>
                                <NoData description="OOPs! No Bed Information Found" />
                            </div>
                        </>
            }


        </main>
    );
}