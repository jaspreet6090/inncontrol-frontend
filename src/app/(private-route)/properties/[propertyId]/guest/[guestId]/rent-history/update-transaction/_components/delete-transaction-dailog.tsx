import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import useDeleteTranx from "../_actions/use-delete-tranx";
import React from "react";
import { Trash2Icon } from "lucide-react";

export function DeleteTransactionDialog({ tranxId, propertyId, guestId }: { tranxId: string, propertyId: string, guestId: string }) {
    const [open, setOpen] = React.useState(false);
    const deleteTranx = useDeleteTranx(propertyId, guestId);

    function handleDelete() {
        deleteTranx.mutate(tranxId);
        if (!deleteTranx.isPending && deleteTranx.isSuccess) {
            setOpen(false);
        }
    }
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={"destructive"} size={"icon"}><Trash2Icon /></Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete Transaction</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete this transaction? This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <button className="bg-gray-200 px-4 py-2 rounded-md mr-2">Cancel</button>
                    </DialogClose>
                    <Button disabled={deleteTranx.isPending} onClick={handleDelete}>Delete</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}