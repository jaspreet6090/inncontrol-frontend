import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

interface UseSentEmailOptions {
  email: string;
  userId: string;
}

export default function useSentEmail({ email, userId }: UseSentEmailOptions) {
  return useMutation({
    mutationFn: async () => {
      await request({
        url: `/sentRentReminder`,
        method: "POST",
        data: {
          email,
          userId,
        },
      });
    },
    onMutate: () => toast.loading("Sending email..."),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Email sent successfully");
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
}
