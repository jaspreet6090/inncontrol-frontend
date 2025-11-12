import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import { handleDateAdjustment } from "@/helpers/date-adjustment";
import { toast } from "sonner";

export default function useDownloadFinance() {
  return useMutation({
    mutationFn: async ({
      propertyId,
      from,
      to,
    }: {
      propertyId: string;
      from?: Date;
      to?: Date;
    }) => {
      return await request({
        method: "POST",
        url: "finance/reports/pdf",
        params: {
          filterType: "custom",
          propertyId,
          from: handleDateAdjustment(from!),
          to: handleDateAdjustment(to!),
        },
      });
    },
    onMutate: () => {
      toast.loading("Requesting statement...", { id: "download-finance" });
    },

    onSuccess: () => {
      toast.success("Statement sent to your email!", {
        id: "download-finance",
      });
    },
    onError: () => {
      toast.error("No data available for the selected date range.", {
        id: "download-finance",
      });
    },
  });
}
