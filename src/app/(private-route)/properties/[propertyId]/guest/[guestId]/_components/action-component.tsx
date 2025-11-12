import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { BsThreeDots } from "react-icons/bs";
import ChangeRentDateSheet from "../../_components/change-rent-date-sheet";
import { useState } from "react";
import { LeaveGuestDialog } from "./leave-guest";

type Props = {
    assignedTenantId: string,
    dateOfJoining: string,
    securityAmount: number,
    pendingAmount: number

}
export default function ActionComponent({ assignedTenantId, dateOfJoining, securityAmount, pendingAmount }: Props) {
    const [guestToLeave, setGuestToLeave] = useState<string | null>(null);
    const [amountDetails, setAmountDetails] = useState<{
        security: number;
        due: number;
    }>({
        security: 0,
        due: 0,
    });
    const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
    return (
        <div className="">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="cursor-pointer">
                       Action <BsThreeDots className="size-4 rotate-90" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>

                    <DropdownMenuItem
                     onSelect={(e) => e.preventDefault()} 
                        className="cursor-pointer"

                    >
                        <ChangeRentDateSheet tenantId={assignedTenantId ?? ""} prevStartDate={dateOfJoining}  />
                    </DropdownMenuItem>

                  

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        className="cursor-pointer text-red-500"
                        onClick={() => {
                            setGuestToLeave(assignedTenantId);
                            setAmountDetails({
                                security: securityAmount ?? 0,
                                due: pendingAmount ?? 0,
                            });
                            setLeaveDialogOpen(true);
                        }}
                    >
                        Leave
                    </DropdownMenuItem>

                </DropdownMenuContent>
            </DropdownMenu>

            <LeaveGuestDialog
                open={leaveDialogOpen}
                onOpenChange={setLeaveDialogOpen}
                guestId={guestToLeave || ""}
                security={amountDetails?.security || 0}
                due={amountDetails?.due || 0}
            />
        </div>
    );
}