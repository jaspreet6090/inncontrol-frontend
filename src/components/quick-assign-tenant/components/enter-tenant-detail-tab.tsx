import { Button } from "@/components/ui/button";
import useQuickAssignStore from "../_hooks/use-quick-assign-store";
import { useAssignBed } from "@/app/(private-route)/properties/[propertyId]/(details)/floor/[floorId]/room/[roomId]/_hooks/use-assign-bed";
import { Label } from "@/components/ui/label";
import { TooltipDemo } from "@/components/ui/tooltip";
import RequiredStar from "@/components/ui/required-star";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import ReactSelect from "@/components/ui/react-select";
import { DatePicker } from "@/components/ui/date-picker";
import useGetRooms from "@/app/(private-route)/properties/[propertyId]/(details)/floor/[floorId]/room/[roomId]/_hooks/use-get-room";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

export default function EnterTenantDetailTab

    () {
    const symbol = useUserCurrencySymbol()
    const { setOpen, bedDetails, tenantDetails, setTenantDetails, setCurrentStep } = useQuickAssignStore()
    const assignBed = useAssignBed({ roomId: bedDetails.roomId ?? "", setOpen: () => setOpen(false) });

    const roomData = useGetRooms(bedDetails.floorId ?? "");

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (assignBed.isPending) return;
        console.log(tenantDetails);
        assignBed.mutate({
            name: tenantDetails.name ?? "",
            email: tenantDetails.email ?? undefined,
            phoneNumber: tenantDetails.phoneNumber.startsWith('+') ? tenantDetails.phoneNumber.slice(1) : tenantDetails.phoneNumber,
            bedId: bedDetails.bedId ?? "",
            paidAmount: tenantDetails.paidAmount ?? 0,
            paymentMethod: tenantDetails.paymentMethod ?? "Cash",
            discountAmount: tenantDetails.discountAmount ?? 0,
            joinDate: tenantDetails.joinDate ?? new Date(),
            securityAmount: tenantDetails.securityAmount ?? 0,
        }, {
            onSuccess: () => {
                window.location.href = `/properties/${bedDetails.propertyId}/floor/${bedDetails.floorId}/room/${bedDetails.roomId}`
            }
        });


    }

    const currentRoom = roomData.data?.find((room) => room._id === bedDetails.roomId);
    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-4">


            <h2>Enter Tenant Detail</h2>

            <div>
                <Label className="mb-1.5">
                    <TooltipDemo text="Tenant name is required" />  Name{" "}
                    <RequiredStar />
                </Label>
                <Input
                    type="text"
                    required
                    title=" Name"
                    placeholder="Enter  name here..."
                    value={tenantDetails.name ?? ""}
                    onChange={(e) =>
                        setTenantDetails({ ...tenantDetails, name: e.target.value })
                    }
                />
            </div>


            <div className="">
                <Label className="mb-1.5">
                    <TooltipDemo text="Tenant phone number is required" />
                    Phone Number <RequiredStar />
                </Label>
                <PhoneInput defaultCountry="IN" value={tenantDetails.phoneNumber} onChange={(e) => setTenantDetails({ ...tenantDetails, phoneNumber: e ?? "" })} placeholder="Enter phone number here..." required />

            </div>

            <div>
                <Label className="mb-1.5">
                    <TooltipDemo text="Tenant email is optional" />
                    Email
                </Label>
                <Input
                    type="email"
                    placeholder="Enter email here..."
                    title=" Email"

                    value={tenantDetails.email ?? ""}
                    onChange={(e) =>
                        setTenantDetails({ ...tenantDetails, email: e.target.value })
                    }
                />
            </div>

            <p className="font-semibold">Payment Details</p>
            <div className="text-sm">
                <span>Total Amount : {symbol}{currentRoom?.rentType === "shared" ? currentRoom.sharedRentPerBed : currentRoom?.privateRoomRent}</span> |{" "}
                <span>
                    Rent Type : {currentRoom?.rentType === "shared" ? "Shared" : "Private"}
                </span>
            </div>
            <div>
                <Label className="mb-1.5">
                    Paid Amount
                </Label>
                <Input
                    type="number"
                    placeholder="0"
                    value={tenantDetails.paidAmount ?? ""}
                    onChange={(e) =>
                        setTenantDetails({ ...tenantDetails, paidAmount: parseInt(e.target.value) })
                    }
                />
            </div>
            <div>
                <Label className="mb-1.5">
                    <TooltipDemo text="Discount amount is optional" /> Discount
                    Amount
                </Label>
                <Input
                    type="number"
                    placeholder="0"
                    value={tenantDetails.discountAmount ?? ""}
                    onChange={(e) =>
                        setTenantDetails({ ...tenantDetails, discountAmount: parseInt(e.target.value) })
                    }
                />
            </div>
            <div>
                <Label className="mb-1.5">
                    <TooltipDemo text="Security amount is optional" /> Securiy
                    Amount
                </Label>
                <Input
                    type="number"
                    placeholder="0"
                    value={tenantDetails.securityAmount ?? ""}
                    onChange={(e) =>
                        setTenantDetails({ ...tenantDetails, securityAmount: parseInt(e.target.value) })
                    }
                />
            </div>

            <>
                <Label className="mb-1.5">
                    Payment Method
                </Label>

                <ReactSelect
                    isClearable={false}
                    value={
                        tenantDetails.paymentMethod
                            ? {
                                value: tenantDetails.paymentMethod,
                                label: tenantDetails.paymentMethod,
                            }
                            : null
                    }
                    onChange={(selectedValue) => {
                        if (selectedValue && "value" in selectedValue) {
                            setTenantDetails({
                                ...tenantDetails,
                                paymentMethod:
                                    selectedValue.value as "Cash" | "Online" | "UPI",
                            });
                        }
                    }}
                    options={["Cash", "Online", "UPI"].map((mode) => ({
                        value: mode,
                        label: mode,
                    }))}
                />
            </>

            <>
                <Label className="mb-1.5">
                    Joining Date <RequiredStar />
                </Label>
                <DatePicker

                    initialDate={tenantDetails.joinDate ?? new Date()}
                    onDateChange={(selectedDate) => {
                        setTenantDetails({
                            ...tenantDetails,
                            joinDate: selectedDate,
                        });
                    }}
                />
            </>

            <div className="grid grid-cols-2 gap-4">
                <Button
                    disabled={assignBed.isPending}
                    variant={"outline"}
                    onClick={() => {
                        if (assignBed.isPending) return;
                        setCurrentStep(1);
                    }}
                >
                    Previous
                </Button>

                <Button type="submit" disabled={assignBed.isPending}>{assignBed.isPending ? "Saving..." : "Save"}</Button>
            </div>
        </form>
    );
}