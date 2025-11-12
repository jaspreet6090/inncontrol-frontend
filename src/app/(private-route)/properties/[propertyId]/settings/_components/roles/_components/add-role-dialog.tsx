import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import useAddRole, { AddRoleSchema, TAddRoleSchema } from "../_hooks/use-add-role";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useState } from "react";

export default function AddRoleDialog({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const { data: currentUser } = useGetCurrentUser();
    const propertyId = currentUser?.propertyId || "";
    const addRole = useAddRole(propertyId);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<TAddRoleSchema>({
        resolver: zodResolver(AddRoleSchema),
        defaultValues: {
            name: "",
            email: "",
            phoneNumber: "",
        },
        mode: "onChange",
    });

    const onSumit = (data: TAddRoleSchema) => {
        addRole.mutate(data);
        if (addRole.isSuccess) setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Role</DialogTitle>
                    <DialogDescription>
                        Add a new role to your property and manage permissions.
                    </DialogDescription>
                </DialogHeader>

                <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSumit)}>
                    <div className="">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            {...register("name")}
                            placeholder="Enter full name"
                        />
                        {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}

                    </div>
                    <div className="">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            {...register("email")}
                            placeholder="Enter email address"
                        />
                        {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
                    </div>
                    <div className="">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <Input
                            id="phoneNumber"
                            {...register("phoneNumber")}
                            placeholder="Enter phone number"
                        />
                        {errors.phoneNumber && <p className="text-sm text-red-600 mt-1">{errors.phoneNumber.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 mt-8">
                        <DialogClose asChild>
                            <Button variant="outline" className="mr-2">Cancel</Button>
                        </DialogClose>
                        <Button type="submit">Add Role</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}