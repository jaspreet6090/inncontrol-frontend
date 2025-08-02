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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus } from "lucide-react"
import { useAddAdvanceUser } from "../_hooks/use-add-advance-user"
import { useState } from "react"
import { PhoneInput } from "@/components/ui/phone-input"

export default function AddAdvanceUserDialog({ propertyId }: { propertyId: string }) {
    const [data, setData] = useState({
        open: false,
        name: "",
        email: "",
        phoneNumber: "",
        advancePaidAmount: 0,
        notes: "",
    });
    const addGuest = useAddAdvanceUser(() => {
        setData({
            open: false,
            name: "",
            email: "",
            phoneNumber: "",
            advancePaidAmount: 0,
            notes: "",
        });
    });

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        addGuest.mutate({
            name: data.name,
            email: data.email ? data.email : undefined,
            phoneNumber: data.phoneNumber.slice(1),
            advancePaidAmount: data.advancePaidAmount,
            notes: data.notes ? data.notes : undefined,
            propertyId
        });

    }
    return (
        <Dialog open={data.open} onOpenChange={(e) => {
            setData((prev) => ({ ...prev, open: e }));
            if (!e) {
                setData({
                    open: false,
                    name: "",
                    email: "",
                    phoneNumber: "",
                    advancePaidAmount: 0,
                    notes: "",

                });
            }
        }}>

            <DialogTrigger asChild>
                <Button >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Guest
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Guest</DialogTitle>
                    <DialogDescription>
                        Add a new guest to the system. Please fill in the details below.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                disabled={addGuest.isPending}
                                id="name"
                                value={data.name}
                                onChange={(e) => setData((prev) => ({ ...prev, name: e.target.value }))}
                                placeholder="Enter guest name"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <PhoneInput
                                disabled={addGuest.isPending}
                                defaultCountry="IN"
                                id="phoneNumber"
                                value={data.phoneNumber}
                                onChange={(value) => setData((prev) => ({ ...prev, phoneNumber: value }))}
                                placeholder="Enter guest phone number"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email (Optional)</Label>
                            <Input
                                disabled={addGuest.isPending}
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData((prev) => ({ ...prev, email: e.target.value }))}
                                placeholder="Enter guest email"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="advancePaidAmount">Advance Paid Amount</Label>
                            <Input
                                disabled={addGuest.isPending}
                                id="advancePaidAmount"
                                type="number"
                                value={data.advancePaidAmount}
                                onChange={(e) => setData((prev) => ({ ...prev, advancePaidAmount: parseFloat(e.target.value) }))}
                                placeholder="Enter advance paid amount"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="notes">Notes (Optional)</Label>
                            <Input
                                disabled={addGuest.isPending}
                                id="notes"
                                value={data.notes}
                                onChange={(e) => setData((prev) => ({ ...prev, notes: e.target.value }))}
                                placeholder="Enter notes"
                            />
                        </div>


                    </div>
                    <DialogFooter className="grid grid-cols-2 gap-4">
                        <DialogClose asChild>
                            <Button variant="outline" disabled={addGuest.isPending}>Cancel</Button>
                        </DialogClose>
                        <Button type="submit" disabled={addGuest.isPending}>{addGuest.isPending ? "Adding..." : "Add"}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
