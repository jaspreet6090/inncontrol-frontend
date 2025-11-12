import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";
import { useLeadStore } from "../_store/use-lead-store";

export default function useUpdateLead(setOpen: (open: boolean) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => {
      return request({
        url: `/lead/${id}`,
        method: "PUT",
        data: useLeadStore.getState().lead,
      });
    },
    onMutate: () =>
      toast.loading("Updating customer...", { id: "update-lead" }),
    onSuccess: () => {
      toast.success("Customer updated successfully", { id: "update-lead" });
      useLeadStore.getState().resetLead();
      queryClient.refetchQueries({ queryKey: ["leads"] });
      setOpen(false);
      useLeadStore.getState().resetLead();
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "update-lead" });
    },
  });
}
