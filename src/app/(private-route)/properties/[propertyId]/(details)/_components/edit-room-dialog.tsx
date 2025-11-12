"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import RequiredStar from "@/components/ui/required-star";
import { useState } from "react";
import useEditFloor from "../_hooks/use-edit-floor";

export default function EditFloorDialog({
  children,
  propertyId,
  floorData,
  onClose,
}: {
  children: React.ReactNode;
  propertyId: string;
  floorData: TFloor;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [floor, setFloor] = useState<{
    floorName: string;
    floorNumber: number;
  }>({
    floorName: floorData.floorName || "",
    floorNumber: floorData.floorNumber || 0,
  });
  const editFloor = useEditFloor();

  return (
    <Dialog
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        if (!e) {
          setFloor({
            floorName: floorData.floorName || "",
            floorNumber: floorData.floorNumber || 0,
          });
        }
         if (!e) {
          onClose?.();
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Floor</DialogTitle>
          <DialogDescription>
            Are you sure you want to add a new floor?
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <Label htmlFor="floorName" className="mb-1.5">
            Floor Name{" "}
            <span className="text-muted-foreground text-xs">
              (Minimum 3 characters)
            </span>{" "}
            <RequiredStar />
          </Label>
          <Input
            id="floorName"
            placeholder="Ground Floor"
            onChange={(e) =>
              setFloor({
                ...floor,
                floorName: e.target.value,
              })
            }
            value={floor.floorName}
          />
        </div>
        <div className="mb-4">
          <Label htmlFor="floorNumber" className="mb-1.5">
            Floor Number <RequiredStar />
          </Label>
          <Input
            id="floorName"
            placeholder="Ground Floor"
            onChange={(e) => {
              setFloor({
                ...floor,
                floorNumber: Number(e.target.value),
              });
            }}
            value={floor.floorNumber}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <DialogClose asChild>
            <Button className="w-full" variant={"outline"}>
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button
              disabled={
                editFloor.isPending ||
                floor.floorName.length < 3 ||
                floor.floorNumber <= 0
              }
              className="w-full"
              onClick={() => {
                editFloor.mutate({
                  propertyId,
                  floor: {
                    ...floorData,
                    floorName: floor.floorName,
                    floorNumber: floor.floorNumber,
                  },
                });
                onClose?.();
              }}
            >
              Confirm
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
