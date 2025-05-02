import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLazyGetUserByEmail } from "@/hooks/use-get-user-by-email";
import { useState } from "react";
import { TenantStore, useAddTenantStore } from "../_hooks/add-tenant-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { TooltipDemo } from "@/components/ui/tooltip";
import ReactSelect from "@/components/ui/react-select";
import { useAssignBed } from "../_hooks/use-assign-bed";
import { useAddUser } from "@/hooks/use-add-user";
import RequiredStar from "@/components/ui/required-star";
import { DatePicker } from "@/components/ui/date-picker";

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
  const [step, setStep] = useState<"search" | "user-not-found" | "user-found">(
    "search"
  );
  const [open, setOpen] = useState(false);
  const store = useAddTenantStore();
  const { mutate: fetchUsersByEmail, isPending } =
    useLazyGetUserByEmail(setStep);
  const addUser = useAddUser(setStep);
  const assignBed = useAssignBed({ roomId, setOpen });

  const handleSearch = () => {
    fetchUsersByEmail(store.tenant.email ?? "");
  };

  const addUserFn = (e: React.FormEvent) => {
    e.preventDefault();
    if (addUser.isPending) return;
    addUser.mutate({
      name: store.tenant.name ?? "",
      email: store.tenant.email ?? "",
    });
  };

  const assignBedFn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store.tenant.email) return;
    if (assignBed.isPending) return;
    assignBed.mutate({
      userId: store.tenant.userId ?? "",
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
        setStep("search");
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4">
        <SheetTitle>Assign Tenants</SheetTitle>

        {step === "search" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!store.tenant.email) return;
              if (isPending) return;
              handleSearch();
              setStep("user-not-found");
            }}
          >
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">
                  Email <RequiredStar />
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={store.tenant.email ?? ""}
                  onChange={(e) =>
                    store.setTenant({
                      ...store.tenant,
                      email: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <Button type="submit" className="mt-4 w-full">
              Search
            </Button>
          </form>
        )}

        {step === "user-found" && (
          <form onSubmit={assignBedFn} className="space-y-4">
            <div>
              <Label className="mb-1.5">
                <TooltipDemo text="Tenant name cannot be changed" /> Tenant Name{" "}
                <RequiredStar />
              </Label>
              <Input
                className="cursor-not-allowed"
                title="Tenant Name"
                readOnly
                value={store.tenant.name ?? ""}
                onChange={(e) =>
                  store.setTenant({ ...store.tenant, name: e.target.value })
                }
              />
            </div>

            <div>
              <Label className="mb-1.5">
                <TooltipDemo text="Tenant email cannot be changed" /> Tenant
                Email <RequiredStar />
              </Label>
              <Input
                className="cursor-not-allowed"
                title="Tenant Email"
                readOnly
                value={store.tenant.email ?? ""}
                onChange={(e) =>
                  store.setTenant({ ...store.tenant, email: e.target.value })
                }
              />
            </div>

            <p className="font-semibold">Payment Details</p>
            <div className="text-sm">
              <span>Total Amount : ₹{rentPerBed}</span> |{" "}
              <span>
                Rent Type : {rentType[0].toUpperCase() + rentType.slice(1)}
              </span>
            </div>
            <div>
              <Label className="mb-1.5">
                Paid Amount <RequiredStar />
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
                Payment Method <RequiredStar />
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
                initialDate={store.tenant.joinDate}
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
                variant={"outline"}
                onClick={() => {
                  store.setTenant({} as TenantStore);
                  setStep("search");
                }}
              >
                Back
              </Button>

              <Button type="submit">Save</Button>
            </div>
          </form>
        )}

        {step === "user-not-found" && (
          <div className="space-y-4">
            <p>User not found, please add a new user</p>

            <div className="space-y-4">
              <div>
                <Label className="mb-1.5">
                  Tenant Name <RequiredStar />
                </Label>
                <Input
                  value={store.tenant.name ?? ""}
                  onChange={(e) =>
                    store.setTenant({ ...store.tenant, name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label className="mb-1.5">
                  Tenant Email <RequiredStar />
                </Label>
                <Input
                  value={store.tenant.email ?? ""}
                  onChange={(e) =>
                    store.setTenant({ ...store.tenant, email: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <Button
                  variant={"outline"}
                  onClick={() => {
                    store.setTenant({} as TenantStore);
                    setStep("search");
                  }}
                >
                  Back
                </Button>

                <Button
                  onClick={(e) => {
                    if (isPending) return;
                    if (!store.tenant.userId) {
                      addUserFn(e);
                    } else {
                      assignBedFn(e);
                    }
                  }}
                >
                  Save
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
