"use client";
import Loader from "@/components/global/loader";
import useGetFloor from "../_hooks/use-get-floor";
import { notFound, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, PlusCircleIcon } from "lucide-react";
import Divider from "@/components/ui/divider";
import AddRoomDialog from "./add-room-sheet";
import useGetRooms from "../room/[roomId]/_hooks/use-get-room";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { BsThreeDotsVertical } from "react-icons/bs";
import AnimationLoader from "@/components/global/animation-loader";
import { amenitiesList } from "@/constants/amenties";
import React, { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MdBed } from "react-icons/md";

import ReactSelect from "@/components/ui/react-select";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import EditRoomDialog from "./edit-room-sheet";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { cn } from "@/lib/utils";
import DragDropReorder from "./reordering";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import useGetProperties from "@/app/(private-route)/properties/_hooks/use-get-properties";

export default function Main({ floorId }: { floorId: string }) {
  const [rentType, setRentType] = React.useState<string>("All");
  const [openPopoverRoomId, setOpenPopoverRoomId] = useState<string | null>(
    null
  );

  const handleEditRoom = () => {
    setOpenPopoverRoomId(null);
  };
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";

  const { data: propertiesData } = useGetProperties(propertyId);
  const { data, isLoading } = useGetFloor(floorId);
  const { data: rooms, isLoading: roomsLoading } = useGetRooms(floorId);
  const allPropertiesFloors = propertiesData?.floors || {};
  const floors = allPropertiesFloors[propertyId as keyof typeof allPropertiesFloors] as TFloor[] || [];
  const router = useRouter();

  if (isLoading || roomsLoading) return <Loader />;

  if (!data || !rooms) return notFound();

  return (
    <main className="container pb-16 pt-8">
      {/* Floor Detail */}
      <div className="bg-background p-4 lg:p-8 rounded-lg grid lg:grid-cols-2 items-start">
        <div className="flex items-center gap-2 col-span-full">
          <Button variant="ghost" size={"icon"} onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <div className="">
            <h2>{data.floorName}</h2>
          </div>
          <div className="ml-auto">
            <span className="text-muted-foreground text-xs">
              Change Floor :
            </span>
            <ReactSelect
              isClearable={false}
              options={floors.map((floor) => ({
                label: floor.floorName,
                value: floor._id,
              }))}
              value={{
                label: data.floorName,
                value: data._id,
              }}
              onChange={(selected) => {
                if (selected && "value" in selected) {
                  toast.info(`Redirecting to ${selected.label}...`, {
                    duration: 500,
                  });
                  router.push(
                    `/properties/${propertyId}/floor/${selected.value}`
                  );
                }
              }}
            />
          </div>
        </div>

        <Divider />

        <div className="text-lg py-1">
          <span>Total Rooms : </span>
          <span className="font-semibold">{data.totalRooms}</span>
        </div>

        <div className="ml-auto flex items-center gap-2 ">
          <AddRoomDialog
            propertId={data.propertyId}
            floorId={data._id}
            disabled={data?.totalRooms === 20}
          >
            <Button
              disabled={data.totalRooms === 20}
              className=" text-base [&>svg]:size-5!"
            >
              <PlusCircleIcon /> Add Room
            </Button>
          </AddRoomDialog>
          <DragDropReorder propertyId={data.propertyId} floorId={floorId} rooms={rooms.map(room => ({ _id: room._id ?? "", roomNumber: room.roomNumber }))} />
        </div>
      </div>

      <div className="mt-8 bg-background p-4 lg:p-8 rounded-lg border">
        <div className="flex items-center justify-between">
          <h2>Rooms</h2>
          <div className="space-x-2">
            {[
              {
                key: "Shared",
                value: rooms.filter((room) => room.rentType === "shared")
                  .length,
              },
              {
                key: "Private",
                value: rooms.filter((room) => room.rentType === "private")
                  .length,
              },
            ].map((item) => {
              return (
                <Badge variant={"outline"} key={item.key} className="text-sm">
                  <span>{item.key} : </span>
                  <span>{item.value}</span>
                </Badge>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          {/* Tabs to switch between beds all, available, occupied */}
          {["All", "Shared", "Private"].map((tab) => (
            <Badge
              key={tab}
              variant={tab === rentType ? "default" : "outline"}
              className="text-base h-10 px-4 cursor-pointer"
              onClick={() => setRentType(tab)}
            >
              {tab}
            </Badge>
          ))}
        </div>

        {rooms.length > 0 ? (
          <div className="mt-6 grid sm:grid-cols-2  xl:grid-cols-3 gap-8 items-start">
            {rooms
              .filter((room) => {
                if (rentType === "All") return true;
                if (rentType === "Shared" && room.rentType === "shared")
                  return true;
                if (rentType === "Private" && room.rentType === "private")
                  return true;
              })
              .map((room) => (
                <div
                  key={room._id}
                  className="relative hover:scale-105 border rounded-md p-4 shadow   duration-300"
                >
                  <Link
                    href={`/properties/${data.propertyId}/floor/${floorId}/room/${room._id}`}
                    className=" "
                  >
                    <Image
                      src={"/placeholders/property.png"}
                      width={1000}
                      height={1000}
                      alt={String(room._id)}
                      className="object-cover h-36 w-full rounded-md border"
                    />

                    <div className={`space-y-2 mt-2 `}>
                      <div className="flex items-center gap-2 border-b py-2">
                        <span>Room Number :</span>
                        <span className="font-semibold">{room.roomNumber}</span>
                        <div className="ml-auto">
                          {room.availableBeds && room.availableBeds > 0 ? (
                            <Badge variant={"available"}>Available</Badge>
                          ) : (
                            <Badge variant={"full"}>Full</Badge>
                          )}
                        </div>
                      </div>

                      {[
                        {
                          key: "Room Type",
                          value: room.rentType
                            ? room.rentType[0].toUpperCase() +
                            room.rentType.slice(1)
                            : "",
                        },
                        { key: "Total Beds", value: room.totalBeds },
                        { key: "Available Beds", value: room.availableBeds },
                        {
                          key: `${room.rentType === "shared" ? "Shared Rent Per Bed" : "Private Room Rent"}`,
                          value:
                            room.rentType === "shared"
                              ? room.sharedRentPerBed
                              : room.privateRoomRent,
                        },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center gap-2 border-b pb-2"
                        >
                          <span>{item.key}:</span>
                          {item.key === "Room Type" ? (
                            <Badge className="text-sm">{item.value}</Badge>
                          ) : (
                            <span className="font-semibold">{item.value}</span>
                          )}
                          {item.key.includes("Beds") && <MdBed />}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2">
                      <span>Amenities</span>
                      <div className="mt-2 flex flex-wrap gap-1 items-center">
                        {room.amenities.slice(0, 3).map((amenityId) => {
                          const amenity = amenitiesList.find(
                            (a) => a._id === amenityId
                          );
                          if (!amenity) return null;

                          return (
                            <Badge
                              key={amenityId}
                              variant="outline"
                              className="flex items-center gap-1"
                            >
                              {React.createElement(amenity.icon)}
                              {amenity.name}
                            </Badge>
                          );
                        })}
                        {room.amenities.length > 3 && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Badge variant="outline">
                                  +{room.amenities.length - 3}
                                </Badge>
                              </TooltipTrigger>
                              <TooltipContent className="space-y-1 w-56">
                                {room.amenities.slice(3).map((amenityId) => {
                                  const amenity = amenitiesList.find(
                                    (a) => a._id === amenityId
                                  );
                                  if (!amenity) return null;
                                  return (
                                    <Badge
                                      key={amenityId}
                                      variant="outline"
                                      className="flex items-center gap-2 invert border"
                                    >
                                      {React.createElement(amenity.icon)}
                                      {amenity.name}
                                    </Badge>
                                  );
                                })}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </div>
                  </Link>
                  <div className="absolute top-6 right-6 z-10">
                    <Popover
                      open={openPopoverRoomId === room._id}
                      onOpenChange={(open) => {
                        setOpenPopoverRoomId(open ? (room._id ?? null) : null);
                      }}
                    >
                      <PopoverTrigger asChild>
                        <Button>
                          <BsThreeDotsVertical />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-28 py-2 px-0">
                        <EditRoomDialog
                          roomData={room}
                          propertyId={data.propertyId}
                          onClose={handleEditRoom}
                        >
                          <button className="w-full  cursor-pointer text-sm hover:bg-accent py-2 px-4 border-b text-left ">
                            Edit
                          </button>
                        </EditRoomDialog>
                        <ConfirmationDialog
                          onConfirm={() => {
                            setOpenPopoverRoomId(null);
                            console.log("delete");
                          }}
                          title="Are you sure you want to delete this room?"
                          description="This action cannot be undone. This will permanently delete your data from our servers."
                        >
                          <button
                            disabled={room.totalBeds !== room.availableBeds}
                            className={cn(
                              "w-full cursor-pointer text-red-600 text-sm hover:bg-accent py-2 px-4 text-left  border-b",
                              room.totalBeds !== room.availableBeds &&
                              "pointer-events-none opacity-50"
                            )}
                          >
                            Delete
                          </button>
                        </ConfirmationDialog>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <AnimationLoader className="mx-auto h-72" />
            <h2 className="text-center mt-4">No Rooms Found</h2>
            <AddRoomDialog
              propertId={data.propertyId}
              floorId={data._id}
              disabled={data?.totalRooms === 10}
            >
              <Button
                disabled={data.totalRooms === 10}
                className=" text-base [&>svg]:size-5! mt-4 "
              >
                <PlusCircleIcon /> Add Room
              </Button>
            </AddRoomDialog>
          </div>
        )}
      </div>



    </main>
  );
}
