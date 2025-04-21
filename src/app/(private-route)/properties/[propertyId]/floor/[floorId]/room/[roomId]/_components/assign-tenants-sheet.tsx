import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLazyGetUserByEmail } from "@/hooks/use-get-user-by-email";
import { useState } from "react";
import { useAddTenantStore } from "../_hooks/add-tenant-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { TooltipDemo } from "@/components/ui/tooltip";
import ReactSelect from "@/components/ui/react-select";
import { useAssignBed } from "../_hooks/use-assign-bed";
import { useAddUser } from "@/hooks/use-add-user";

export default function AssignTenantsSheet({
  children,
  roomId,
  bedId,
}: {
  children: React.ReactNode;
  roomId: string;
  bedId: string;
}) {
  const [step, setStep] = useState<"search" | "user-not-found" | "user-found">(
    "search"
  );
  const [open, setOpen] = useState(false);
  const store = useAddTenantStore();
  const { mutate: fetchUsersByEmail, isPending } =
    useLazyGetUserByEmail(setStep);
  const addUser = useAddUser(setStep);
  const assignBed = useAssignBed({roomId,setOpen});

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
      paidFee: store.tenant.paidFee ?? 0,
      paymentMode: store.tenant.paymentMode ?? "Cash",
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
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
                <Label htmlFor="email">Email</Label>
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
            <Button type="submit" className="mt-4 w-full">Search</Button>
          </form>
        )}

        {step === "user-found" && (
          <form
            onSubmit={assignBedFn}
            className="space-y-4"
          >
            <div>
              <Label className="mb-1.5">
                <TooltipDemo text="Tenant name cannot be changed" /> Tenant
                Name{" "}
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
                Email{" "}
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

            <div>
              <Label className="mb-1.5">Paid Amount</Label>
              <Input
                type="number"
                value={store.tenant.paidFee ?? ""}
                onChange={(e) =>
                  store.setTenant({
                    ...store.tenant,
                    paidFee: parseInt(e.target.value),
                  })
                }
              />
            </div>

            <>
              <Label className="mb-1.5">Payment Method</Label>
              <ReactSelect
                value={
                  store.tenant.paymentMode
                    ? {
                        value: store.tenant.paymentMode,
                        label: store.tenant.paymentMode,
                      }
                    : null
                }
                onChange={(selectedValue) => {
                  if (selectedValue && "value" in selectedValue) {
                    store.setTenant({
                      ...store.tenant,
                      paymentMode:
                        selectedValue.value as TTenant["paymentMode"],
                    });
                  }
                }}
                options={["Cash", "Online"].map((mode) => ({
                  value: mode,
                  label: mode,
                }))}
              />
            </>

            <div className="grid grid-cols-2 gap-4">
              <Button
                variant={"outline"}
                onClick={() => {
                  store.setTenant({});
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
                <Label className="mb-1.5">Tenant Name</Label>
                <Input
                  value={store.tenant.name ?? ""}
                  onChange={(e) =>
                    store.setTenant({ ...store.tenant, name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label className="mb-1.5">Tenant Email</Label>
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
                    store.setTenant({});
                    setStep("search");
                  }}
                >
                  Back
                </Button>

                <Button onClick={(e)=>{
                  if (isPending) return;
                  if(!store.tenant.userId){
                    addUserFn(e);
                  }else{
                    assignBedFn(e);
                  }
                }}>Save</Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
