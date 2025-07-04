import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogContent,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLeadStore } from "../../_store/use-lead-store";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { leadSchema, TLeadSchema } from "../../_validator";
import { zodResolver } from "@hookform/resolvers/zod";
import ErrorMessage from "@/components/global/error-message";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import useAddLead from "../../_hooks/use-add-lead";
import useUpdateLead from "../../_hooks/use-update-lead";

export default function LeadDialog({
  children,
  type,
  leadData,
  propertyId,
}: {
  children: React.ReactNode;
  type: "add" | "edit";
  leadData?: TLead;
  propertyId?: string;
}) {
  const { lead, setLead, resetLead } = useLeadStore();
  const [isOpen, setIsOpen] = useState(false);
  const addLead = useAddLead(setIsOpen);
  const updateLead = useUpdateLead(setIsOpen);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isValid },
  } = useForm<TLeadSchema>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: leadData?.name ?? lead.name,
      email: leadData?.email ?? lead.email,
      note: leadData?.note ?? lead.note,
      phoneNumber: leadData?.phoneNumber ?? lead.phoneNumber,
      dob: leadData?.dob
        ? new Date(leadData.dob)
        : lead.dob
          ? new Date(lead.dob)
          : new Date(),
    },
    mode: "onChange",
  });

  function submitHandler(data: TLeadSchema) {
    if (!isValid) return;
    setLead({
      ...lead,
      propertyId: propertyId ?? "",
      ...data,
    });
    if (type === "add") {
      addLead.mutate();
    } else {
      updateLead.mutate(leadData?._id ?? "");
    }
  }
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(e) => {
        if (e) {
          const defaults = {
            name: leadData?.name ?? lead.name,
            email: leadData?.email ?? lead.email,
            note: leadData?.note ?? lead.note,
            phoneNumber: leadData?.phoneNumber ?? lead.phoneNumber,
            dob: leadData?.dob
              ? new Date(leadData.dob)
              : lead.dob
                ? new Date(lead.dob)
                : new Date(),
          };

          reset(defaults); // Reset form to store-based defaults
        }
        setIsOpen(e);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="capitalize">{type} Customer</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(submitHandler)}>
          <div className="max-h-[50dvh] overflow-y-auto hide-scrollbar grid gap-4 px-2">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                {...register("name")}
                placeholder="Enter customer name"
              />
              {errors.name?.message && (
                <ErrorMessage message={errors.name?.message} />
              )}
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="Enter customer email"
              />
              {errors.email?.message && (
                <ErrorMessage message={errors.email?.message} />
              )}
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <div className="absolute top-0 rounded-l-md p-1 flex items-center justify-center text-sm left-0 bg-muted text-muted-foreground h-10">
                  +91
                </div>
                <Input
                  id="phone"
                  type="number"
                  {...register("phoneNumber")}
                  placeholder="0000000000"
                  className="pl-10"
                />
              </div>
              {errors.phoneNumber?.message && (
                <ErrorMessage message={errors.phoneNumber?.message} />
              )}
            </div>

            <div>
              <Label htmlFor="dob">Date of Birth</Label>
              <Controller
                control={control}
                name="dob"
                render={({ field }) => (
                  <DatePicker
                    onDateChange={field.onChange}
                    initialDate={field.value}
                  />
                )}
              />
              {errors.dob?.message && (
                <ErrorMessage message={errors.dob?.message} />
              )}
            </div>

            <div>
              <Label htmlFor="note">
                Note <span className="text-muted-foreground">(Optional)</span>
              </Label>
              <Textarea
                id="note"
                {...register("note")}
                rows={4}
                className="resize-none"
              />
              {errors.note?.message && (
                <ErrorMessage message={errors.note?.message} />
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setIsOpen(false);
                resetLead();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={addLead.isPending || !isValid}>
              {type === "add" ? "Add Lead" : "Update Lead"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
