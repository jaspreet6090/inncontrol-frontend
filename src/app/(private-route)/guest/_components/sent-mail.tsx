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
import useSentEmail from "../_hooks/use-sent-email";

interface LeaveGuestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onSuccess?: () => void;
}

export function SentMailDialog({
  open,
  onOpenChange,
  email,
  onSuccess,
}: LeaveGuestDialogProps) {
  const { mutate: sendMail, isPending } = useSentEmail({ email });

  const handleConfirm = () => {
    sendMail(undefined, {
      onSuccess: () => {
        toast.success("Mail has sent successfully.");
        onOpenChange(false);
        onSuccess?.();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Sent Mail</DialogTitle>
          <DialogDescription>
            Are you sure you want to send mail to {email}? This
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
