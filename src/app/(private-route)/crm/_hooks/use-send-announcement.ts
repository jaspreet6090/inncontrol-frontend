import { useMutation } from "@tanstack/react-query";
import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useCRMStore } from "../_store/use-crm-store";
import { toast } from "sonner";

export default function useSendAnnouncement() {
  const { announcement, setDialogOpen, resetAnnouncement, setCurrentStep } =
    useCRMStore();
  return useMutation({
    mutationFn: async () => {
      const response = await request({
        url: "announcements/send",
        method: "POST",
        data: announcement,
      });
      return response;
    },
    onMutate: () =>
      toast.loading("Sending announcement...", { id: "send-announcement" }),
    onSuccess: () => {
      toast.success("Announcement sent successfully", {
        id: "send-announcement",
      });
      resetAnnouncement();
      setDialogOpen(false);
      setCurrentStep("edit-template");
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "send-announcement" });
    },
  });
}
