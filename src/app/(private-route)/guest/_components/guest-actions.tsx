// components/GuestActions.tsx
"use client";

import { useState } from "react";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { LeaveGuestDialog } from "./leave-guest";

interface GuestActionsProps {
  guestId: string;
  onRecordPayment: () => void;
}

export function GuestActions({ guestId, onRecordPayment }: GuestActionsProps) {
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenuItem className="cursor-pointer" onClick={onRecordPayment}>
        Record Payment
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className="cursor-pointer text-red-500"
        onClick={() => setLeaveDialogOpen(true)}
      >
        Leave
      </DropdownMenuItem>

      <LeaveGuestDialog
        open={leaveDialogOpen}
        onOpenChange={setLeaveDialogOpen}
        guestId={guestId}
      />
    </>
  );
}
