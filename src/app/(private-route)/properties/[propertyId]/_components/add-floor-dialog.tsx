"use client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription,  DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import useAddFloor from "../_hooks/use-add-floor";


export default function AddFloorDialog({children,propertId,disabled}:{children: React.ReactNode,propertId: string,disabled?: boolean}) {
    const addFloor = useAddFloor();

    if(disabled) return <>{children}</>
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add  Floor</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to add a new floor?
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-4">
                    <DialogClose asChild>
                        <Button className="w-full" variant={"outline"}>Cancel</Button>
                    </DialogClose>

                    <DialogClose asChild>
                        <Button className="w-full" onClick={()=> addFloor.mutate(propertId)}>Confirm</Button>
                    </DialogClose>
                </div>
            </DialogContent>
        </Dialog>
    )
}