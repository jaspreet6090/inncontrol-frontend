import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useMessStore } from "./use-mess-store";

export default function useSetMessMenu() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messMenu: TMessMenu) => {
      //check if

      return await request({
        method: "POST",
        url: "/mess-menus",
        data: messMenu,
      });
    },
    onMutate: () =>
      toast.loading("Updating mess menu...", { id: "set-mess-menu" }),
    onSuccess: () => {
      toast.success("Mess menu updated successfully", { id: "set-mess-menu" });
      queryClient.refetchQueries({ queryKey: ["messMenu"] });
      useMessStore.getState().setIsEditing(false);
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "set-mess-menu" });
      console.error("Error updating mess menu:", error);
    },
  });
}
