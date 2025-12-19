import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function useAssignPermission(wardanId: string) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (permissions: WardanPermissionMap) => {
      return request({
        method: "POST",
        url: "auth/warden/assign-property-permissions",
        data: {
          userId: wardanId,
          propertyId,
          permissions: {
            [propertyId]: permissions,
          },
        },
      });
    },
    onMutate: () => toast.loading("Please Wait", { id: "permission" }),
    onSuccess: () => {
      toast.success("Permissions Updated Successfully", { id: "permission" });
      queryClient.refetchQueries({ queryKey: ["get-all-assigned-wardans"] });
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "permission" });
    },
  });
}
