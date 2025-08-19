import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import useUpdatedueDate from "../_hooks/use-update-due-date";
import { format } from "date-fns";

export default function ChangeRentDateSheet(
    {
        tenantId, prevStartDate, title }: { tenantId: string, prevStartDate: string, title?: string }
) {
    const [sheetData, setSheetData] = useState({
        open: false,
        startDate: new Date(),
        tenantId: tenantId || "",
    });

    const updateDueDate = useUpdatedueDate(() => setSheetData({ ...sheetData, open: false }));
    return (
        <Sheet open={sheetData.open} onOpenChange={(open) => setSheetData({ ...sheetData, open })}>
            <SheetTrigger className="w-full text-sm">{ title || "Modify Due Date"}</SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Change Due Cycle</SheetTitle>
                    <SheetDescription>This is a monthly due cycle of the tenant</SheetDescription>
                </SheetHeader>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    if (updateDueDate.isPending) return;
                    updateDueDate.mutate({ id: sheetData.tenantId, startDate: sheetData.startDate });
                }} className="px-4 flex flex-col gap-4">
                    <div className="">
                        <Label htmlFor="startDate">Previous Start Date</Label>
                        <p>{format(new Date(prevStartDate), "dd/MM/yyyy")}</p>
                    </div>
                    <div className="">
                        <Label htmlFor="startDate">Start Date</Label>
                        <DatePicker isDisabled={updateDueDate.isPending} initialDate={sheetData.startDate}
                            onDateChange={(date) => setSheetData({ ...sheetData, startDate: date })} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <SheetClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </SheetClose>
                        <Button type="submit" disabled={updateDueDate.isPending}>{updateDueDate.isPending ? "Updating..." : "Update"}</Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}