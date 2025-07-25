import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export default function useDeleteDue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dueId: string) => {
      return await request({
        url: `delete/due`,
        method: "DELETE",
        params: {
          dueId,
        },
      });
    },
    onMutate: () => {
      toast.loading("Deleting due...", { id: "delete-due" });
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["dues"] });
      toast.success("Due deleted successfully", { id: "delete-due" });
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "delete-due" });
    },
  });
}
