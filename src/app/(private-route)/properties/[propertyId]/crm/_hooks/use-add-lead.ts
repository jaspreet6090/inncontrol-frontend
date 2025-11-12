import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";
import { useLeadStore } from "../_store/use-lead-store";

export default function useAddLead(setOpen: (open: boolean) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      return request({
        url: "/lead",
        method: "POST",
        data: useLeadStore.getState().lead,
      });
    },
    onMutate: () => toast.loading("Adding customer...", { id: "add-lead" }),
    onSuccess: () => {
      toast.success("Customer added successfully", { id: "add-lead" });
      useLeadStore.getState().resetLead();
      queryClient.refetchQueries({ queryKey: ["leads"] });
      setOpen(false);
      useLeadStore.getState().resetLead();
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "add-lead" });
    },
  });
}
