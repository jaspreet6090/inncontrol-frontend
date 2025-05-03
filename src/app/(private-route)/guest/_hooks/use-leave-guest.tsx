// _hooks/use-leave-guest.ts
import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface UseLeaveGuestOptions {
  _id: string;
}

export default function useLeaveGuest({ _id }: UseLeaveGuestOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await request({
        url: `/assigned-tenants/${_id}/close-stay`,
        method: "PATCH",
      });
    },
    onMutate: () => toast.loading("Processing guest removal..."),
    onSuccess: () => {
      toast.dismiss();
      queryClient.invalidateQueries({ queryKey: ["assignedTenants"] });
    },
    onError: (error) => {
      toast.error(parseError(error));
    },
  });
}
