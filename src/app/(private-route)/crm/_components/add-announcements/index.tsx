"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import EditTemplate from "./edit-template";

export default function AddAnnouncements({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<
    "edit-template" | "select-tenants"
  >("edit-template");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-full max-h-[90vh] overflow-y-auto min-w-[50dvw] ">
        <DialogHeader>
          <DialogTitle>{currentStep === "edit-template" ? "Enter Details" : "Select Tenants"}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 my-4">
          {currentStep === "edit-template" ? (
            <EditTemplate />
          ) : (
            <>Select Tenants</>
          )}
        </div>

        <DialogFooter className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            onClick={() => {
              if (currentStep === "edit-template") {
                setOpen(false);
              } else {
                setCurrentStep("edit-template");
              }
            }}
          >
            {currentStep === "edit-template" ? "Cancel" : "Back"}
          </Button>
          <Button
            onClick={() =>
              setCurrentStep(
                currentStep === "edit-template"
                  ? "select-tenants"
                  : "edit-template"
              )
            }
          >
            {currentStep === "edit-template" ? "Next" : "Send Announcement"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
