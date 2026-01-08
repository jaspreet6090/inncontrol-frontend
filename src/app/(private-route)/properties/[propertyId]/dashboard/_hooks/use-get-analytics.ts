import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export default function UseGetAnalytics(setData: (data: string) => void) {
  return useMutation({
    mutationFn: async (data: string) => {
      return await request<string>({
        method: "POST",
        url: "/ai",
        data: { prompt: data },
      });
    },
    onMutate: () => toast.loading("Please wait...+", { id: "get-analytics" }),
    onSuccess: (data) => {
      toast.success("Analytics fetched successfully", { id: "get-analytics" });
      setData(data);
    },
    onError: (error) => toast.error(parseError(error), { id: "get-analytics" }),
  });
}
