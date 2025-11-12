"use client";
import { Button } from "@/components/ui/button";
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
import { useState } from "react";
import RequiredStar from "@/components/ui/required-star";
import {
  CustomMultiValue,
  CustomMultiValueRemove,
  CustomOption,
} from "./add-room-sheet";
import useEditRoom from "../_hooks/use-edit-room";

export default function EditRoomDialog({
  children,
  roomData,
  propertyId,
  onClose,
}: {
  children: React.ReactNode;
  propertyId: string;
  roomData: TRoom;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);
  const editRoom = useEditRoom(setOpen, roomData._id ?? "", propertyId);

  const store = useRoomStore();

  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        store.setRoom({
          ...store.room,
          roomNumber: roomData.roomNumber,
          rentType: roomData.rentType as TSeaterType,
          sharedRentPerBed: roomData.sharedRentPerBed,
          privateRoomRent: roomData.privateRoomRent,
          amenities: roomData.amenities,
          isActive: roomData.isActive,
        });
        if (!e) {
          onClose();
        }
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>

      <SheetContent className="p-4 lg:p-8">
        <SheetTitle>Edit Room</SheetTitle>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (editRoom.isPending) return;
            onClose();
            editRoom.mutate();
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


          {/* Rent according to rent type */}
          {store.room.rentType === "shared" && (
            <div>
              <Label className="mb-1.5">
                Shared Rent Per Bed <RequiredStar />
              </Label>
              <Input
                type="number"
                placeholder="Enter Shared Rent Per Bed"
                value={store.room.sharedRentPerBed ?? ""}
                onChange={(e) => {
                  store.setRoom({
                    ...store.room,
                    sharedRentPerBed: parseInt(e.target.value),
                  });
                }}
              />
            </div>
          )}

          {store.room.rentType === "private" && (
            <div>
              <Label className="mb-1.5">
                Private Room Rent <RequiredStar />
              </Label>
              <Input
                type="number"
                placeholder="Enter Private Room Rent"
                value={store.room.privateRoomRent ?? ""}
                onChange={(e) => {
                  store.setRoom({
                    ...store.room,
                    privateRoomRent: parseInt(e.target.value),
                  });
                }}
              />
            </div>
          )}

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
              value={amenitiesList
                .filter((amenity) => store.room.amenities.includes(amenity._id))
                .map((amenity) => ({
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
              isActive <RequiredStar />
            </Label>

            <ReactSelect
              options={[
                {
                  value: "active",
                  label: "Active",
                },
                {
                  value: "inactive",
                  label: "Inactive",
                },
              ]}
              value={{
                value: store.room.isActive ? "active" : "inactive",
                label: store.room.isActive ? "Active" : "Inactive",
              }}
              onChange={(selectedOption) => {
                if (selectedOption && "value" in selectedOption) {
                  store.setRoom({
                    ...store.room,
                    isActive: selectedOption.value === "active" ? true : false,
                  });
                }
              }}
              placeholder="Select Active Status"
              className="mt-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4 border-t pt-4">
            <SheetClose asChild>
              <Button variant={"outline"}>Cancel</Button>
            </SheetClose>

            <Button type="submit" disabled={editRoom.isPending}>
              Update
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
