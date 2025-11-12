import useAdjustDue, { TAdjustDueData } from "../_hooks/use-adjust-due";
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import ReactSelect from "@/components/ui/react-select";
import { Textarea } from "@/components/ui/textarea";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
import { useState } from "react";

export default function AdjustDueDailog({
    children,
    dueData,
    assignedTenantId
}: {
    children: React.ReactNode;
    dueData: TDue;
    assignedTenantId: string;
}) {
    const symbol = useUserCurrencySymbol()
    const [open, setOpen] = useState(false);
    const adjustDue = useAdjustDue(setOpen);
    const [data, setData] = useState<TAdjustDueData>({
        dueId: "",
        method: "",
        note: "",
        assignedTenantId: "",
    });

    function handleInputChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setData({
            ...data,
            [name]: value,
        });
    }
    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (adjustDue.isPending) return;
        adjustDue.mutate(data);
    }
    return (
        <Dialog open={open} onOpenChange={(e) => {
            setOpen(e);
            if (e) {
                setData({
                    dueId: dueData._id,
                    method: "",
                    note: "",
                    assignedTenantId: assignedTenantId || "",
                });
            }
        }
        }>

            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">

                <DialogHeader>
                    <DialogTitle>Adjust Due </DialogTitle>
                    <DialogDescription>
                        Adjust the due  for {dueData.categoryName} - {symbol}{dueData.amount}.

                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 grid-cols-1">
                    <div className="grid gap-4">
                        <div className="grid gap-3">
                            <Label htmlFor="method">Payment Method</Label>
                            <ReactSelect required isClearable={false} isSearchable={false} options={["Cash", "UPI"].map((method) => ({ value: method, label: method }))} value={data.method ? { value: data.method, label: data.method } : null} onChange={(e) => {
                                if (e && "value" in e) {
                                    setData({ ...data, method: e.value });
                                }
                            }} placeholder="Select payment method" />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="note">Payment Note</Label>
                            <Textarea id="note" name="note" placeholder="Enter payment note" value={data.note} onChange={handleInputChange} />
                        </div>

                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button type="submit" disabled={adjustDue.isPending}>Save</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}