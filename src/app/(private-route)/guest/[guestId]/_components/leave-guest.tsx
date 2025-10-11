// components/LeaveGuestDialog.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import useLeaveGuest from "../../_hooks/use-leave-guest";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

interface LeaveGuestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guestId: string;
  security: number;
  due: number;
}

export function LeaveGuestDialog({
  open,
  onOpenChange,
  guestId,
  security,
  due,
}: LeaveGuestDialogProps) {
  const symbol = useUserCurrencySymbol();
  const { mutate: leaveGuest, isPending } = useLeaveGuest(
    guestId,
    onOpenChange
  );
  const [isAdjusted, setIsAdjusted] = useState(true);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Guest Removal</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove this guest from the room? This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4 mt-2" onSubmit={(e) => e.preventDefault()}>
          {[
            {
              label: "Total Due",
              value: due,
            },
            {
              label: "Security Deposit",
              value: security,
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center gap-4 text-lg border-b pb-1.5"
            >
              <p className="font-semibold">{label}:</p>
              <p>{symbol}{value}</p>
            </div>
          ))}

          <>
            <Label className="mb-1.5 text-lg font-semibold">
              Adjust Amount
            </Label>
            <div className="flex items-center gap-2">
              <Input
                checked={isAdjusted}
                id="adjust-amount"
                type="checkbox"
                onChange={() => setIsAdjusted(!isAdjusted)}
                className="size-8"
              />
              <Label htmlFor="adjust-amount" className="text-sm">
                Do you want adjust the remaing due amount with the security
                amount
              </Label>
            </div>
          </>

          {isAdjusted ? (
            <>
              {due > security ? (
                <div className="flex items-center gap-4 text-lg border-b pb-1.5">
                  <p className="font-semibold">Remaing Due:</p>
                  <p>{symbol}{due - security}</p>
                </div>
              ) : (
                <div className="flex items-center gap-4 text-lg border-b pb-1.5">
                  <p className="font-semibold">Refund:</p>
                  <p>{symbol}{security - due}</p>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-4 text-lg border-b pb-1.5">
              <p className="font-semibold">Remaing Due:</p>
              <p>{symbol}{due}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-8">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isPending}
              onClick={() => leaveGuest(isAdjusted)}
            >
              Unassign
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
