import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

export default function useDeleteWardan() {
  const queryClient = useQueryClient();
  const propertyId = usePropertyIdStore((state) => state.propertyId);
  return useMutation({
    mutationFn: async (wardanId: string) => {
      return await request({
        url: `auth/warden/remove-property`,
        method: "POST",
        data: { wardenId: wardanId, propertyId },
      });
    },
    onMutate: () =>
      toast.loading("Deleting Wardan...", { id: "delete-wardan" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get-all-assigned-wardans"] });
      toast.success("Wardan deleted successfully!", {
        id: "delete-wardan",
      });
    },
    onError: (error) => {
      const message = parseError(error);
      toast.error(message, { id: "delete-wardan" });
    },
  });
}
