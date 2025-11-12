import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export type TAdjustDueData = {
  dueId: string;
  method: string;
  note: string;
  assignedTenantId: string;
};
export default function useAdjustDue(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TAdjustDueData) => {
      return await request({
        url: `adjust/dues`,
        method: "POST",
        data,
      });
    },
    onMutate: () => toast.loading("Adjusting due...", { id: "adjust-due" }),
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["dues"] });
      toast.success("Due adjusted successfully", { id: "adjust-due" });
      setOpen(false);
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "adjust-due" });
    },
  });
}
