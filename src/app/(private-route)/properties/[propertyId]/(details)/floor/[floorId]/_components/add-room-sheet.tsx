"use client";
import { Button } from "@/components/ui/button";
import useAddRoom from "../_hooks/use-add-room";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRoomStore } from "../_hooks/room-store";
import ReactSelect from "@/components/ui/react-select";
import { Badge } from "@/components/ui/badge";
import { amenitiesList } from "@/constants/amenties";
import { X } from "lucide-react";
import { useState } from "react";
import RequiredStar from "@/components/ui/required-star";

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
  const [open, setOpen] = useState(false);
  const addRoom = useAddRoom(setOpen, floorId, propertId);
  const store = useRoomStore();

  if (disabled) return <>{children}</>;

  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        store.reset();
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>

      <SheetContent className="p-4 lg:p-8">
        <SheetTitle>Add Room</SheetTitle>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (addRoom.isPending) return;

            addRoom.mutate();
          }}
        >
          <div className="">
            <Label className="mb-1.5">
              Room Number <RequiredStar />
            </Label>
            <Input
              type="number"
              placeholder="Enter Room Number"
              value={store.room.roomNumber ?? ""}
              onChange={(e) => {
                store.setRoom({ ...store.room, roomNumber: e.target.value });
              }}
            />
          </div>

          <div>
            <Label className="mb-1.5">
              Rent Type <RequiredStar />
            </Label>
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
            <Label className="mb-1.5">
              Amenities <RequiredStar />
            </Label>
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
              Amount <RequiredStar />
            </Label>

            {store.room.rentType === "shared" ? (
              <Input
                placeholder="0"
                type="number"
                value={store.room.sharedRentPerBed ?? ""}
                onChange={(e) => {
                  store.setRoom({
                    ...store.room,
                    sharedRentPerBed: parseInt(e.target.value),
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
            <Label className="mb-1.5">
              Total Beds <RequiredStar />
            </Label>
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
          <div className="grid grid-cols-2 gap-4 mt-4 border-t pt-4">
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
export const CustomOption = (props: any) => {
  const { data, innerRef, innerProps } = props;
  const Icon = data.icon;

  return (
    <div
      ref={innerRef}
      {...innerProps}
      className="flex items-center gap-2 px-3 py-2 hover:bg-muted  cursor-pointer"
    >
      <Icon size={18} />
      <span className="text-sm">{data.label}</span>
    </div>
  );
};

// Custom MultiValue Display
export const CustomMultiValue = (props: any) => {
  const { data } = props;
  const Icon = data.icon;
  return (
    <div className="flex items-center gap-2 m-1 bg-muted border rounded p-1 ">
      <Icon size={14} />
      <span className="text-xs"> {data.label}</span>
      <X
        size={12}
        className="cursor-pointer text-red-600 bg-red-100"
        onClick={props.removeProps.onClick}
      />
    </div>
  );
};

export const CustomMultiValueRemove = (props: any) => (
  <div {...props.innerProps} className="pl-1 pr-0.5 cursor-pointer">
    <X size={10} />
  </div>
);
