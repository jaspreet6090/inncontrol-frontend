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
import useAddFloor from "../_hooks/use-add-floor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import RequiredStar from "@/components/ui/required-star";
import { useState } from "react";

export default function AddFloorDialog({
  children,
  propertyId,
  disabled,
}: {
  children: React.ReactNode;
  propertyId: string;
  disabled?: boolean;
}) {
  const [floorName, setFloorName] = useState<string>("");
  const addFloor = useAddFloor();

  if (disabled) return <>{children}</>;

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Floor</DialogTitle>
          <DialogDescription>
            Are you sure you want to add a new floor?
          </DialogDescription>
        </DialogHeader>

        <div className="my-4">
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
            onChange={(e) => setFloorName(e.target.value)}
            value={floorName}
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
              disabled={addFloor.isPending || floorName.length < 3}
              className="w-full"
              onClick={() =>
                addFloor.mutate({
                  propertyId,
                  floorName,
                })
              }
            >
              Confirm
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
