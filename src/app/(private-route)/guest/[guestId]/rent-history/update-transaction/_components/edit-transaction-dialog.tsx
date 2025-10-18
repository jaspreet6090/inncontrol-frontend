import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import useEditTranx from "../_actions/use-edit-tranx";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Pencil } from "lucide-react";


export function EditTransactionDialog({ tranxId, propertyId, guestId, prevAmount }: { tranxId: string, propertyId: string, guestId: string, prevAmount: number }) {
    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState<number | undefined>(prevAmount);
    const editTranx = useEditTranx(propertyId, guestId, tranxId);

    function handleEdit() {
        if (amount === undefined) return;
        editTranx.mutate(amount);
        if (!editTranx.isPending && editTranx.isSuccess) {
            setOpen(false);
        }
    }


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={"outline"} size={"icon"}><Pencil /></Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Transaction</DialogTitle>
                    <DialogDescription>
                        Edit the details of this transaction.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="">
                        <Label htmlFor="amount">Amount</Label>
                        <Input  id="amount" placeholder="Enter new amount" className="mt-1 w-full" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <button className="bg-gray-200 px-4 py-2 rounded-md mr-2">Cancel</button>
                    </DialogClose>
                    <Button onClick={handleEdit}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

