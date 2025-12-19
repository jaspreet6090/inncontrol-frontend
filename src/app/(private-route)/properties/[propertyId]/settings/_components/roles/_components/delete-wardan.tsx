import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import React from "react";
import useDeleteWardan from "../_hooks/use-delete-wardan";

export function DeleteWardanDialog({ wardanId }: { wardanId: string }) {
    const [open, setOpen] = React.useState(false);
    const deleteTranx = useDeleteWardan();

    function handleDelete() {
        deleteTranx.mutate(wardanId);
        if (!deleteTranx.isPending && deleteTranx.isSuccess) {
            setOpen(false);
        }
    }
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={"destructive"}> Delete</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete Wardan</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete this wardan? This action cannot be undone.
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