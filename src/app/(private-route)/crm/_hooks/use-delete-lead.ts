import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";
import { useLeadStore } from "../_store/use-lead-store";

export default function useDeleteLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => {
      return request({
        url: `/lead/${id}`,
        method: "DELETE",
      });
    },
    onMutate: () =>
      toast.loading("Deleting customer...", { id: "delete-lead" }),
    onSuccess: () => {
      toast.success("Customer deleted successfully", { id: "delete-lead" });
      useLeadStore.getState().resetLead();
      queryClient.refetchQueries({ queryKey: ["leads"] });
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "delete-lead" });
    },
  });
}
