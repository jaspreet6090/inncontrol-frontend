"use client";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import EditTemplate from "./edit-template";
import { useCRMStore } from "../../_store/use-crm-store";
import SelectTenants from "./select-tenants";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Template, templateSchema } from "../../_validator";
import useSendAnnouncement from "../../_hooks/use-send-announcement";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export default function AddAnnouncements({
  children,
  propertyId,
}: {
  children: React.ReactNode;
  propertyId: string;
}) {
  const [search, setSearch] = useState("");

  const { mutate: sendAnnouncement, isPending: isSendingAnnouncement } =
    useSendAnnouncement();
  const {
    dialogOpen,
    setDialogOpen,
    currentStep,
    setCurrentStep,
    announcement,
    setAnnouncement,
  } = useCRMStore();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<Template>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      title: announcement.title,
      message: announcement.message,
      expiresAt: announcement.expiresAt,
    },
    mode: "onChange",
  });

  const onSubmitForEditTemplate = (data: Template) => {
    setAnnouncement({
      ...announcement,
      ...data,
      propertyId,
    });
    setCurrentStep("select-tenants");
  };

  const onSubmitForSelectTenants = () => {
    if (isSendingAnnouncement) return;
    sendAnnouncement();
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-full h-[60vh] min-w-[50dvw] flex flex-col  ">
        <DialogHeader>
          <DialogTitle>
            {currentStep === "edit-template"
              ? "Enter Announcement Details"
              : "Select Tenants"}
          </DialogTitle>
        </DialogHeader>
        {currentStep === "select-tenants" && (
          <div className="relative ">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search Tenants"
              value={search}
              className="pl-10"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 flex-1 px-1   overflow-y-auto">
          {currentStep === "edit-template" ? (
            <EditTemplate
              register={register}
              errors={errors}
              control={control}
            />
          ) : (
            <SelectTenants propertyId={propertyId} search={search} />
          )}
        </div>
        <DialogFooter>
          <div className="grid grid-cols-2 w-full gap-4 border-t pt-4 ">
            <Button
              variant="outline"
              onClick={() => {
                if (currentStep === "select-tenants") {
                  setCurrentStep("edit-template");
                } else {
                  setDialogOpen(false); // close dialog
                }
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={() => {
                if (currentStep === "edit-template") {
                  handleSubmit(onSubmitForEditTemplate)();
                } else {
                  onSubmitForSelectTenants();
                  // We'll submit the announcement from here!
                }
              }}
              disabled={
                currentStep === "select-tenants"
                  ? announcement.recipientIds?.length === 0
                  : !isValid || isSendingAnnouncement
              }
            >
              {currentStep === "edit-template"
                ? "Next"
                : isSendingAnnouncement
                  ? "Sending..."
                  : "Send"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
