"use client";
import { Button } from "@/components/ui/button";
import useAddRoom from "../_hooks/use-add-room";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRoomStore } from "../_hooks/room-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ReactSelect from "@/components/ui/react-select";
import { Badge } from "@/components/ui/badge";
import { amenitiesList } from "@/constants/amenties";
import React from "react";
import { IconType } from "react-icons/lib";
import { X } from "lucide-react";

export default function AddRoomDialog({
  children,
  propertId,
  disabled,
  floorId,
}: {
  children: React.ReactNode;
  propertId: string;
  disabled?: boolean;
  floorId: string;
}) {
  const addRoom = useAddRoom();
  const store = useRoomStore();

  if (disabled) return <>{children}</>;
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>

      <SheetContent className="p-4 lg:p-8">
        <SheetTitle>Add Room</SheetTitle>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (addRoom.isPending) return;
            store.setRoom({
              ...store.room,
              floorId: floorId,
              propertyId: propertId,
            });

            addRoom.mutate(store.room);
          }}
        >
          <div className="">
            <Label className="mb-1.5">Room Number</Label>
            <Input
              placeholder="Enter Room Number"
              value={store.room.roomNumber ?? ""}
              onChange={(e) => {
                store.setRoom({ ...store.room, roomNumber: e.target.value });
              }}
            />
          </div>

          <div>
            <Label className="mb-1.5">Rent Type</Label>
            <div className="grid grid-cols-2 gap-4">
              {["shared", "private"].map((rentType) => {
                return (
                  <Badge
                    variant={
                      store.room.rentType === rentType ? "default" : "outline"
                    }
                    className="w-full text-center h-10 cursor-pointer text-sm "
                    key={rentType}
                    onClick={() =>
                      store.setRoom({
                        ...store.room,
                        rentType: rentType as "shared" | "private",
                      })
                    }
                  >
                    {rentType[0].toUpperCase() + rentType.slice(1)}
                  </Badge>
                );
              })}
            </div>
          </div>

          <div className="">
            <Label className="mb-1.5">Amenities</Label>
            <ReactSelect
              placeholder="Select Amenities"
              isMulti
              options={amenitiesList.map((amenity) => ({
                value: amenity._id,
                label: amenity.name,
                icon: amenity.icon,
              }))}
              components={{
                Option: CustomOption,
                MultiValue: CustomMultiValue,
                MultiValueRemove: CustomMultiValueRemove,
              }}
              onChange={(selectedOption) => {
                const selectedOptions = Array.isArray(selectedOption)
                  ? selectedOption
                  : [selectedOption];

                store.setRoom({
                  ...store.room,
                  amenities: selectedOptions.map((option) => option.value),
                });
              }}
            />
          </div>

          {/* Rent according to rent type */}
          <div className="">
            <Label className="mb-1.5">
              {store.room.rentType === "shared" ? "Shared" : "Private"} Rent
              Amount
            </Label>

            {store.room.rentType === "shared" ? (
              <Input
                placeholder="Enter Room Number"
                value={store.room.sharedRentPerBed ?? ""}
                onChange={(e) => {
                  store.setRoom({
                    ...store.room,
                    sharedRentPerBed: Number(e.target.value),
                  });
                }}
              />
            ) : (
              <Input
                placeholder="Enter Room Number"
                value={store.room.privateRoomRent ?? ""}
                onChange={(e) => {
                  store.setRoom({
                    ...store.room,
                    privateRoomRent: Number(e.target.value),
                  });
                }}
              />
            )}
          </div>

          <div>
            <Label className="mb-1.5">Total Beds</Label>
            <ReactSelect
              placeholder="Select Total Beds"
              options={["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].map(
                (bed) => ({
                  value: bed,
                  label: bed,
                })
              )}
              onChange={(selectedOption) => {
                if (selectedOption && "value" in selectedOption) {
                  store.setRoom({
                    ...store.room,
                    totalBeds: Number(selectedOption.value),
                  });
                }
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <SheetClose asChild>
              <Button variant={"outline"}>Cancel</Button>
            </SheetClose>

            <Button type="submit" disabled={addRoom.isPending}>
              Submit
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

// Custom Option Display
const CustomOption = (props: any) => {
  const { data, innerRef, innerProps } = props;
  const Icon = data.icon;

  return (
    <div
      ref={innerRef}
      {...innerProps}
      className="flex items-center gap-2 px-3 py-2 hover:bg-muted cursor-pointer"
    >
      <Icon size={18} />
      <span>{data.label}</span>
    </div>
  );
};

// Custom MultiValue Display
const CustomMultiValue = (props: any) => {
  const { data } = props;
  const Icon = data.icon;
  return (
    <div className="flex items-center gap-2 m-1 bg-muted border rounded p-1 text-xs">
      <Icon size={14} />
      {data.label}
      {/* <X size={12} className="cursor-pointer" onClick={props.onRemove} /> */}
    </div>
  );
};

const CustomMultiValueRemove = (
    props: any
  ) => (
    <div {...props.innerProps} className="pl-1 pr-0.5 cursor-pointer">
      <X size={10} />
    </div>
  );
