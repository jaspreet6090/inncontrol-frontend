import { useMutation, useQueryClient } from "@tanstack/react-query";

import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export default function useUpdatedueDate(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: string; startDate: Date }) => {
      return await request({
        url: `update/assigned-tenants/${data?.id}`,
        method: "PATCH",
        data: {
          startDate: data?.startDate,
        },
      });
    },
    onMutate: () => toast.loading("Please wait...", { id: "update-due-date" }),
    onSuccess: () => {
      toast.success("Due date updated successfully", { id: "update-due-date" });
      queryClient.refetchQueries({ queryKey: ["assignedTenants"] });
      queryClient.refetchQueries({ queryKey: ["guest"] });
      setOpen(false);
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "update-due-date" });
    },
  });
}
