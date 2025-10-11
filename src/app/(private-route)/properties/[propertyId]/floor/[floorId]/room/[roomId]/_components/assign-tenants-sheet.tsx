import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";
import { TenantStore, useAddTenantStore } from "../_hooks/add-tenant-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { TooltipDemo } from "@/components/ui/tooltip";
import ReactSelect from "@/components/ui/react-select";
import { useAssignBed } from "../_hooks/use-assign-bed";
import RequiredStar from "@/components/ui/required-star";
import { DatePicker } from "@/components/ui/date-picker";
import { PhoneInput } from "@/components/ui/phone-input";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

export default function AssignTenantsSheet({
  children,
  roomId,
  bedId,
  rentType,
  rentPerBed,
}: {
  children: React.ReactNode;
  roomId: string;
  bedId: string;
  rentType: "shared" | "private";
  rentPerBed: number;
}) {
const symbol = useUserCurrencySymbol()
  const [open, setOpen] = useState(false);
  const store = useAddTenantStore();

  const assignBed = useAssignBed({ roomId, setOpen });

  const assignBedFn = (e: React.FormEvent) => {
    e.preventDefault();
    if (assignBed.isPending) return;
    assignBed.mutate({
      name: store.tenant.name ?? "",
      email: store.tenant.email ?? undefined,
      phoneNumber: store.tenant.phoneNumber.slice(1) ?? "",
      bedId: bedId ?? "",
      paidAmount: store.tenant.paidAmount ?? 0,
      paymentMethod: store.tenant.paymentMethod ?? "Cash",
      discountAmount: store.tenant.discountAmount ?? 0,
      joinDate: store.tenant.joinDate ?? new Date(),
      securityAmount: store.tenant.securityAmount ?? 0,
    });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        store.setTenant({} as TenantStore);

      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4 ">
        <SheetTitle>Assign Tenants</SheetTitle>

        <form onSubmit={assignBedFn} className="space-y-4 overflow-y-auto">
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
              value={store.tenant.name ?? ""}
              onChange={(e) =>
                store.setTenant({ ...store.tenant, name: e.target.value })
              }
            />
          </div>


          <div className="">
            <Label className="mb-1.5">
              <TooltipDemo text="Tenant phone number is required" />
              Phone Number <RequiredStar />
            </Label>
            <PhoneInput defaultCountry="IN" value={store.tenant.phoneNumber} onChange={(e) => store.setTenant({ ...store.tenant, phoneNumber: e })} placeholder="Enter phone number here..." required />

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

              value={store.tenant.email ?? ""}
              onChange={(e) =>
                store.setTenant({ ...store.tenant, email: e.target.value })
              }
            />
          </div>

          <p className="font-semibold">Payment Details</p>
          <div className="text-sm">
            <span>Total Amount : {symbol}{rentPerBed}</span> |{" "}
            <span>
              Rent Type : {rentType[0].toUpperCase() + rentType.slice(1)}
            </span>
          </div>
          <div>
            <Label className="mb-1.5">
              Paid Amount
            </Label>
            <Input
              type="number"
              placeholder="0"
              value={store.tenant.paidAmount ?? ""}
              onChange={(e) =>
                store.setTenant({
                  ...store.tenant,
                  paidAmount: parseInt(e.target.value),
                })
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
              value={store.tenant.discountAmount ?? ""}
              onChange={(e) =>
                store.setTenant({
                  ...store.tenant,
                  discountAmount: parseInt(e.target.value),
                })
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
              value={store.tenant.securityAmount ?? ""}
              onChange={(e) =>
                store.setTenant({
                  ...store.tenant,
                  securityAmount: parseInt(e.target.value),
                })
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
                store.tenant.paymentMethod
                  ? {
                    value: store.tenant.paymentMethod,
                    label: store.tenant.paymentMethod,
                  }
                  : null
              }
              onChange={(selectedValue) => {
                if (selectedValue && "value" in selectedValue) {
                  store.setTenant({
                    ...store.tenant,
                    paymentMethod:
                      selectedValue.value as TenantStore["paymentMethod"],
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

              initialDate={store.tenant.joinDate ?? new Date()}
              onDateChange={(selectedDate) => {
                store.setTenant({
                  ...store.tenant,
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
                store.setTenant({} as TenantStore);
                setOpen(false);
              }}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={assignBed.isPending}>{assignBed.isPending ? "Saving..." : "Save"}</Button>
          </div>
        </form>




      </SheetContent >
    </Sheet >
  );
}
