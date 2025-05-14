import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { toast } from "sonner";
import { useGuestStore } from "./use-guest-store";
import { useMutation, useQueryClient } from "@tanstack/react-query";


export const useUpdateVerificationDocuments = () => {
  const queryClient = useQueryClient();
  const { guestData } = useGuestStore();

  return useMutation({
    mutationFn: async (userId : string) => {
      // Get the current files from the store
      const { agreementFile, idFrontImageFile, idBackImageFile } = guestData;

      // Create FormData for file uploads
      const formData = new FormData();

      // Only append files that have been newly selected (have a file object)
      if (agreementFile.file) {
        formData.append("agreementFile", agreementFile.file);
      }

      if (idFrontImageFile.file) {
        formData.append("idFrontImageFile", idFrontImageFile.file);
      }

      if (idBackImageFile.file) {
        formData.append("idBackImageFile", idBackImageFile.file);
      }

      // If no files were changed, return early to avoid unnecessary API call
      if (formData.entries().next().done) {
        toast.info("No changes to save");
        return null;
      }

      // Send the form data to the server
      return await request({
        method: "PATCH",
        url: `/profile/user/upload-documents/${userId}`,
        data: formData,
      });
    },
    onMutate: () => toast.loading("Uploading documents..."),
    onSuccess: (data) => {
      toast.dismiss();
      if (data) {
        toast.success("Documents updated successfully");
        // Refresh guest data
        queryClient.refetchQueries({ queryKey: ["guest"] });
      }
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
};
