"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import useSentEmail from "../_hooks/use-sent-email";
import { Mail, Contact, X } from "lucide-react";

interface LeaveGuestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onSuccess?: () => void;
  userId: string;
}

export function SentMailDialog({
  open,
  onOpenChange,
  email,
  onSuccess,
  userId,
}: LeaveGuestDialogProps) {
  const { mutate: sendMail, isPending } = useSentEmail({ email, userId });

  const handleConfirm = () => {
    sendMail(undefined, {
      onSuccess: () => {
        toast.success("Mail has been sent successfully.");
        onOpenChange(false);
        onSuccess?.();
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <div className="relative">
          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <X className="h-4 w-4 cursor-pointer" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <AlertDialogHeader>
          <AlertDialogTitle>Send Payment Reminder</AlertDialogTitle>
          <AlertDialogDescription>
            You&apos;re about to send a payment reminder to:
            <span className="font-bold">{email}</span> (or phone number) This
            message will be sent via your selected method (Email/SMS). Please
            confirm to proceed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex items-center justify-end gap-6">
          <div className="flex flex-col items-center gap-1">
            <AlertDialogCancel className="p-2 border-0 hover:bg-accent rounded-full">
              <Contact className="h-5 w-5" />
            </AlertDialogCancel>
            <span className="text-xs text-muted-foreground">SMS</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <AlertDialogAction
              onClick={handleConfirm}
              disabled={isPending}
              className="p-2 border-0 hover:bg-destructive/90 rounded-full"
            >
              {isPending ? (
                <div className="h-5 w-5 border-2 border-destructive rounded-full animate-spin" />
              ) : (
                <Mail className="h-5 w-5" />
              )}
            </AlertDialogAction>
            <span className="text-xs text-muted-foreground">
              {isPending ? "Sending..." : "Mail"}
            </span>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
