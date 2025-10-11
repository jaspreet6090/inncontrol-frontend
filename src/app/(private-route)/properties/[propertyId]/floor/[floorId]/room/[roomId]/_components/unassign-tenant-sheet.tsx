import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";
import useLeaveGuest from "../_hooks/use-leave-guest";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

export default function UnassignTenantSheet({
  children,
  security,
  due,
  _id,
}: {
  children: React.ReactNode;
  security: number;
  due: number;
  _id: string;
}) {
  const symbol = useUserCurrencySymbol()
  const [open, setOpen] = useState(false);
  const [isAdjusted, setIsAdjusted] = useState(true);
  const unassignTenant = useLeaveGuest(_id,setOpen);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4 lg:p-8">
        <SheetTitle>Unassign Tenant</SheetTitle>
        <form className="space-y-4 mt-8" onSubmit={(e) => e.preventDefault()}>
          {[
            {
              label: "Total Due",
              value: due,
            },
            {
              label: "Security Deposit",
              value: security,
            },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center gap-4 text-lg border-b pb-1.5">
              <p className="font-semibold">{label}:</p>
              <p>{symbol}{value}</p>
            </div>
          ))}

          <>
            <Label className="mb-1.5 text-lg font-semibold">
              Adjust Amount
            </Label>
            <div className="flex items-center gap-2">
              <Input
                checked={isAdjusted}
                id="adjust-amount"
                type="checkbox"
                onChange={() => setIsAdjusted(!isAdjusted)}
                className="size-8"
              />
              <Label htmlFor="adjust-amount" className="text-sm">
                Do you want adjust the remaing due amount with the security
                amount
              </Label>
            </div>
          </>

          {isAdjusted ? (
            <>
              {due > security ? (
                <div className="flex items-center gap-4 text-lg border-b pb-1.5">
                  <p className="font-semibold">Remaing Due:</p>
                  <p>{symbol}{due - security}</p>
                </div>
              ) : (
                <div className="flex items-center gap-4 text-lg border-b pb-1.5">
                  <p className="font-semibold">Refund:</p>
                  <p>{symbol}{security - due}</p>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-4 text-lg border-b pb-1.5">
              <p className="font-semibold">Remaing Due:</p>
              <p>{symbol}{due}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-8">
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
            <Button
              type="submit"
              disabled={unassignTenant.isPending}
              onClick={() => unassignTenant.mutate(isAdjusted)}
            >
              Unassign
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
