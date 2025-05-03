// components/LeaveGuestDialog.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import useLeaveGuest from "../_hooks/use-leave-guest";

interface LeaveGuestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guestId: string;
  onSuccess?: () => void;
}

export function LeaveGuestDialog({
  open,
  onOpenChange,
  guestId,
  onSuccess,
}: LeaveGuestDialogProps) {
  const { mutate: leaveGuest, isPending } = useLeaveGuest({ _id: guestId });

  const handleConfirm = () => {
    leaveGuest(undefined, {
      onSuccess: () => {
        toast.success("Guest has left successfully");
        onOpenChange(false);
        onSuccess?.();
      },
    });
  };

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
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? "Processing..." : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
