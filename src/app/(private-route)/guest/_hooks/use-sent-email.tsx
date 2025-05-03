import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

interface UseSentEmailOptions {
  email: string;
}

export default function useSentEmail({ email }: UseSentEmailOptions) {
  return useMutation({
    mutationFn: async () => {
      await request({
        url: `/sentRentReminder`,
        method: "POST",
        data: {
            email
        }
      });
    },
    onMutate: () => toast.loading("Sending email..."),
    onSuccess: () => {
      toast.dismiss();
    },
    onError: (error) => {
      toast.error(parseError(error));
    },
  });
}
