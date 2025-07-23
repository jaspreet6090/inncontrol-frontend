import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { toast } from "sonner";
import { useGuestStore } from "./use-guest-store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useUpdateVerificationDocuments = () => {
  const queryClient = useQueryClient();
  const { guestData } = useGuestStore();

  return useMutation({
    mutationFn: async (userId: string) => {
      const { agreementFile, idFrontImageFile, idBackImageFile } = guestData;

      const agreementFormData = new FormData();
      const documentsFormData = new FormData();

      if (agreementFile.file) {
        agreementFormData.append("agreementFile", agreementFile.file);
      }

      if (idFrontImageFile.file) {
        documentsFormData.append("idFrontImageFile", idFrontImageFile.file);
      }

      if (idBackImageFile.file) {
        documentsFormData.append("idBackImageFile", idBackImageFile.file);
      }

      const hasAgreement = !agreementFormData.entries().next().done;
      const hasDocuments = !documentsFormData.entries().next().done;

      if (!hasAgreement && !hasDocuments) {
        toast.info("No changes to save", { id: "upload-documents" });
        return null;
      }

      await Promise.all([
        hasDocuments &&
          request({
            method: "PATCH",
            url: `/profile/user/upload-documents/${userId}`,
            data: documentsFormData,
          }),
        hasAgreement &&
          request({
            method: "PATCH",
            url: `/profile/user/upload-agreement/${userId}`,
            data: agreementFormData,
          }),
      ]);
    },

    onMutate: () =>
      toast.loading("Uploading documents...", { id: "upload-documents" }),

    onSuccess: () => {
      toast.success("Documents uploaded successfully", {
        id: "upload-documents",
      });
      queryClient.refetchQueries({ queryKey: ["guest"] });
    },

    onError: (error) => {
      toast.error(parseError(error), { id: "upload-documents" });
    },
  });
};
