import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import AddAdvanceUserDialog from "./use-add-advance-user-dailog";
import useGetAdvanceUsers from "../_hooks/use-get-advance-users";
import Loader from "@/components/global/loader";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import useDeleteAdvanceUser from "../_hooks/use-delete-advance-user";
import QuickAssignTenantDialog from "@/components/quick-assign-tenant";

export default function AdvanceBookings() {
    const currentUser = useGetCurrentUser();
    const advanceUserData = useGetAdvanceUsers(currentUser.data?.propertyId || "");
    const users = advanceUserData.data?.pages.flatMap((page) => page.advanceUsers) || [];
    const deleteAdvanceUser = useDeleteAdvanceUser();

    return (
        <section className="section-style">


            <div className="flex justify-between items-center flex-wrap gap-4">
                <h2 className="text-2xl font-semibold">Advance Bookings</h2>
                <AddAdvanceUserDialog propertyId={currentUser.data?.propertyId || ""} />
            </div>
            <div className="">
                {
                    advanceUserData.isLoading ? (
                        <Loader parentClassName="h-72" />
                    ) : users.length ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                            {users.map((user, index) => (
                                <div key={index} className="p-4 border rounded-lg mb-4">
                                    {
                                        [
                                            {
                                                label: "Name",
                                                value: user.name,
                                            },
                                            {
                                                label: "Phone Number",
                                                value: user.phoneNumber,
                                            },
                                            {
                                                label: "Email",
                                                value: user.email || "N/A",
                                            },
                                            {
                                                label: "Advance Paid Amount",
                                                value: user.advancePaidAmount.toLocaleString("en-IN", {
                                                    style: "currency",
                                                    currency: "INR",
                                                }),
                                            },
                                            {
                                                label: "Payment Date",
                                                value: new Date(user.paymentDate).toLocaleDateString("en-IN"),
                                            },
                                            {
                                                label: "Notes",
                                                value: user.notes || "N/A",
                                            }
                                        ].map((field, fieldIndex) => (
                                            <div key={fieldIndex} className="mb-2">
                                                <strong>{field.label}:</strong> {field.value}
                                            </div>
                                        ))
                                    }
                                    <div className="grid-cols-2 grid gap-2 mt-4">
                                        <ConfirmationDialog onConfirm={() => {
                                            if (deleteAdvanceUser.isPending) return
                                            deleteAdvanceUser.mutate(user._id)
                                        }}>
                                            <Button size={"sm"} disabled={deleteAdvanceUser.isPending} variant="destructive" >Delete</Button>
                                        </ConfirmationDialog>
                                        <QuickAssignTenantDialog propertyId={currentUser.data?.propertyId || ""} userDetails={
                                            {
                                                name: user.name,
                                                email: user.email,
                                                phoneNumber: user.phoneNumber,
                                                advancePaidAmount: user.advancePaidAmount,

                                            }
                                        }>
                                            <Button size={"sm"} variant="outline">Assign Bed</Button>
                                        </QuickAssignTenantDialog>

                                    </div>
                                </div>
                            ))
                            }
                            {
                                advanceUserData.hasNextPage ? <Button disabled={advanceUserData.isFetchingNextPage} className="col-span-full w-fit mx-auto" onClick={() => advanceUserData.fetchNextPage()}>{advanceUserData.isFetchingNextPage ? "Loading..." : "Load More"}</Button>
                                    : <p className="text-center col-span-full w-fit mx-auto">End of data</p>
                            }
                        </div>
                    ) : (
                        <p className="text-center">No advance bookings found</p>
                    )
                }



            </div>
        </section >
    );
}