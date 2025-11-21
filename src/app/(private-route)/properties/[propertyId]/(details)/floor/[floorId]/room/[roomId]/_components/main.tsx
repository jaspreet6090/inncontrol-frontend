"use client";

import Loader from "@/components/global/loader";
import useGetBeds from "../_hooks/use-get-bed";
import useGetRooms from "../_hooks/use-get-room";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Divider from "@/components/ui/divider";
import React from "react";
import { amenitiesList } from "@/constants/amenties";
import Image from "next/image";
import AssignTenantsSheet from "./assign-tenants-sheet";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { BsThreeDotsVertical } from "react-icons/bs";
import { cn } from "@/lib/utils";
import UnassignTenantSheet from "./unassign-tenant-sheet";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
import NoData from "@/components/global/no-data";

export default function Main({
  roomId,
  floorId,
}: {
  roomId: string;
  floorId: string;
}) {
  const symbol = useUserCurrencySymbol()
  const [seletedBedsStatus, setSelectedBedsStatus] =
    React.useState<string>("All");
  const [popoverBedId, setPopoverBedId] = React.useState<string | null>(null);

  const { data: roomData, isLoading: roomLoading } = useGetRooms(floorId);
  const { data: bedsData, isLoading: bedsLoading } = useGetBeds(roomId);
  const router = useRouter();

  if (roomLoading || bedsLoading) return <Loader />;

  if (!roomData || !bedsData) return <div className="">
    <NoData />
  </div>;

  const roomDetails = roomData.find((room) => room._id === roomId);

  if (!roomDetails) return <div className="">
    <NoData />
  </div>;

  return (
    <main className=" container pb-16 pt-8">
      {/* Room Details */}
      <div className="bg-background p-4 lg:p-8 border shadow rounded-lg">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size={"icon"} onClick={() => router.back()}>
            <ArrowLeft />
          </Button>

          <div className="">
            <h2>Room {roomDetails.roomNumber}</h2>
            <p className="text-muted-foreground font-semibold">
              Rent :{" "}
              {roomDetails.rentType === "shared" ? (
                <span>{symbol} {roomDetails.sharedRentPerBed} per bed</span>
              ) : (
                <span>{symbol} {roomDetails.privateRoomRent}</span>
              )}
            </p>
          </div>

          <Badge variant={"outline"} className="ml-auto">
            {roomDetails.rentType === "shared" ? "Shared" : "Private"}
          </Badge>
        </div>

        <Divider />
        <div className="pt-2 flex items-center gap-2">
          <span className="font-semibold text-base">Amenities :</span>
          <div className=" flex flex-wrap gap-1 items-center">
            {roomDetails.amenities.map((amenityId) => {
              const amenity = amenitiesList.find((a) => a._id === amenityId);
              if (!amenity) return null;

              return (
                <Badge
                  key={amenityId}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  {React.createElement(amenity.icon)}
                  {amenity.name}
                </Badge>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bed Details */}
      <div className="bg-background p-4 lg:p-8 border shadow rounded-lg mt-4">
        <div className="flex items-center justify-between">
          <h2>Beds</h2>

          <div className="flex items-center gap-2 ">
            <Badge variant={"outline"} className="text-sm">
              Total Beds :{" "}
              <span className="font-semibold">{roomDetails.totalBeds}</span>
            </Badge>
            <Badge className="text-sm">
              Available Beds :{" "}
              <span className="font-semibold">{roomDetails.availableBeds}</span>
            </Badge>
          </div>
        </div>

        {/* Bed List */}
        <div className="mt-6">
          <div className="flex items-center gap-2">
            {/* Tabs to switch between beds all, available, occupied */}
            {["All", "Available", "Occupied"].map((tab) => (
              <Badge
                key={tab}
                variant={tab === seletedBedsStatus ? "default" : "outline"}
                className="text-base h-10 px-4 cursor-pointer"
                onClick={() => setSelectedBedsStatus(tab)}
              >
                {tab}
              </Badge>
            ))}
          </div>

          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3  gap-8">
            {bedsData
              .filter((bed) => {
                if (seletedBedsStatus === "All") return true;

                if (seletedBedsStatus === "Available") {
                  return bed.rentStatus === "available";
                } else {
                  return bed.rentStatus === "occupied";
                }
              })
              ?.map((bed, index) => {
                return (
                  <div
                    key={bed._id}
                    className="relative bg-background border shadow rounded-md p-4 hover:scale-105 duration-300"
                  >
                    <Image
                      src={"/placeholders/property.png"}
                      width={1000}
                      height={1000}
                      alt="placeholder"
                      className="w-full h-36 object-cover rounded-md border"
                    />
                    {[
                      { key: "Bed ", value: bed.bedNumber },
                      {
                        key: "Rent Status",
                        value:
                          bed.rentStatus === "occupied"
                            ? "Occupied"
                            : "Available",
                      },
                      // {
                      //   key: "Seater Type",
                      //   value: bed.seaterType ?? "Not Defined",
                      // },
                    ].map(({ key, value }, index) => (
                      <div
                        key={key}
                        className={`flex items-center gap-2 py-2 ${index !== bedsData.length + 1 - 1 && "border-b"}`}
                      >
                        <span>{key} :</span>
                        {key === "Rent Status" ? (
                          <Badge
                            variant={
                              value === "Occupied" ? "occupied" : "available"
                            }
                          >
                            {value}
                          </Badge>
                        ) : (
                          <span className="font-semibold">{value}</span>
                        )}

                        {index === 0 &&
                          bed.rentStatus === "occupied" &&
                          bed.assignedTenant?.pendingAmount
                          ? bed.assignedTenant.pendingAmount > 0 && (
                            <Badge variant={"default"} className="ml-auto">
                              Due :{" "}
                              <span className="font-semibold">
                                {symbol} {bed.assignedTenant.pendingAmount}
                              </span>
                            </Badge>
                          )
                          : index === 0 &&
                          bed.rentStatus === "occupied" &&
                          bed.assignedTenant?.pendingAmount === 0 && (
                            <Badge className="ml-auto">
                              <span className="font-semibold">Paid </span>
                            </Badge>
                          )}
                      </div>
                    ))}
                    {bed.rentStatus === "occupied" ? (
                      <Button
                        asChild
                        className="w-full mt-2 font-semibold h-10"
                        variant={"outline"}
                      >
                        <Link href={`/guest/${bed.assignedTenant?.userId}`}>
                          Assigned to{" "}
                          <Badge>
                            <Image
                              src={bed.assignedTenant?.profileImgUrl ?? ""}
                              width={1000}
                              height={1000}
                              alt="placeholder"
                              className="w-5 h-5 my-0.5 object-cover rounded-full "
                            />{" "}
                            {bed.assignedTenant?.name}
                          </Badge>
                        </Link>
                      </Button>
                    ) : (
                      <AssignTenantsSheet
                        rentPerBed={
                          roomDetails.rentType === "shared"
                            ? roomDetails.sharedRentPerBed!
                            : roomDetails.privateRoomRent!
                        }
                        rentType={roomDetails.rentType!}
                        roomId={roomDetails._id ?? ""}
                        bedId={bed._id ?? ""}
                      >
                        <Button className="mt-2 w-full h-10" disabled={(roomDetails.rentType === 'private' && index !== 0) ? true : false}>
                          Assign Tenants
                        </Button>
                      </AssignTenantsSheet>
                    )}
                    {bed.rentStatus === "occupied" && (
                      <div className="absolute top-6 right-6 z-10">
                        <Popover
                          open={popoverBedId === bed._id}
                          onOpenChange={(open) => {
                            setPopoverBedId(open ? (bed._id ?? null) : null);
                          }}
                        >
                          <PopoverTrigger asChild>
                            <Button>
                              <BsThreeDotsVertical />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-28 py-2 px-0">
                            <UnassignTenantSheet
                              _id={bed.assignedTenant?._id ?? ""} security={bed.assignedTenant?.securityAmount ?? 0} due={bed.assignedTenant?.pendingAmount ?? 0}>
                              <button
                                className={cn(
                                  "w-full cursor-pointer text-red-600 text-sm hover:bg-accent py-2 px-4 text-left  border-b"
                                )}
                              >
                                Leave
                              </button>
                            </UnassignTenantSheet>
                          </PopoverContent>
                        </Popover>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </main>
  );
}
