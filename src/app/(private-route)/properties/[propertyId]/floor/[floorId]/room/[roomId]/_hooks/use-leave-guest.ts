import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";


export default function useLeaveGuest(_id: string,setOpen: React.Dispatch<React.SetStateAction<boolean>>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (adjust: boolean) => {
      await request({
        url: `/assigned-tenants/${_id}/close-stay`,
        method: "PATCH",
        data: {
          adjust,
        },
      });
    },
    onMutate: () => toast.loading("Please wait..."),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Guest removed successfully");
      queryClient.invalidateQueries({ queryKey: ["assignedTenants"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      queryClient.invalidateQueries({ queryKey: ["all-guests"] });
      setOpen(false);
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
}
