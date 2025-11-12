import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export default function useDeleteAdvanceUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => {
      return request({
        url: `/advance-user`,
        params: {
          id,
        },
        method: "DELETE",
      });
    },
    onMutate: () =>
      toast.loading("Please wait...", { id: "delete-advance-user" }),
    onSuccess: () => {
      toast.success("Guest deleted successfully", {
        id: "delete-advance-user",
      });
      queryClient.refetchQueries({ queryKey: ["advance-users"] });
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "delete-advance-user" });
    },
  });
}
