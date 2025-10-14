"use client";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function useDeleteFinanceEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (_id: string) => {
      return request({
        method: "DELETE",
        url: `finance/${_id}`,
      });
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Entry Delete Successfully");
      queryClient.refetchQueries({ queryKey: ["all-finances"] });
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
}
