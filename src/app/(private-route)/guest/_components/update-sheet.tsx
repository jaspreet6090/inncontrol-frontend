"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import React, { Dispatch, SetStateAction, useEffect } from "react";
import { useGuestStore } from "../_hooks/useGuestStore";
import useUpdateGuest from "../_hooks/use-update-guest"; // Import the hook

interface UpdateSheetProps {
  props: TGuestManagement;
  children: React.ReactNode;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

const UpdateSheet = ({ props, children, open, setOpen }: UpdateSheetProps) => {
  const store = useGuestStore();
  console.log("Props", props);

  // Initialize the mutation hook with the _id from props
  const updateGuest = useUpdateGuest({
    _id: props._id, // Assuming props has an _id field
    setOpen,
  });

  useEffect(() => {
    store.setGuestData({
      ...store.guestData,
      pendingAmount: props?.pendingAmount,
      paidAmount: props.pendingAmount,
      paymentMethod: props.paymentMethod,
    });
  }, [props.paymentMethod, props.pendingAmount,store]);

  const handleSubmit = (e: React.FormEvent) => {
    console.log("submit");
    e.preventDefault();
    // store.setGuestData({
    //   ...store.guestData,
    //   pendingAmount: props?.pendingAmount,
    //   paidAmount: props.paidAmount,
    //   paymentMethod: props.paymentMethod,
    // });
    // Call the mutation
    updateGuest.mutate();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4 lg:p-8">
        <SheetTitle asChild>
          <h2 className="text-2xl font-bold">Record Payment</h2>
        </SheetTitle>

        <form
          onSubmit={handleSubmit} // Use the submit handler
          className="flex flex-col gap-6 mt-8"
        >
          <div>
            <Label htmlFor="pendingAmount" className="mb-1.5">
              Pending Fee (INR)
            </Label>
            <Input
              id="pendingAmount"
              type="number"
              value={store.guestData.pendingAmount}
              onChange={(e) =>
                store.setGuestData({
                  ...store.guestData,
                  pendingAmount: parseFloat(e.target.value),
                })
              }
              disabled
            />
          </div>

          <div>
            <Label htmlFor="paidAmount" className="mb-1.5">
              Paid Fee (INR)
            </Label>
            <Input
              id="paidAmount"
              type="number"
              value={store.guestData.paidAmount}
              onChange={(e) =>
                store.setGuestData({
                  ...store.guestData,
                  paidAmount: parseFloat(e.target.value),
                })
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <SheetClose asChild>
              <Button
                size="lg"
                variant="outline"
                className="w-full"
                type="button"
              >
                Cancel
              </Button>
            </SheetClose>
            <Button size="lg" type="submit" className="w-full">
              Update
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default UpdateSheet;
